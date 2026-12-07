<?php

namespace Database\Seeders;

use App\Models\Appointment;
use App\Models\Part;
use App\Models\RepairOrder;
use App\Models\Service;
use App\Models\ServiceCategory;
use App\Models\User;
use App\Models\Vehicle;
use Database\Factories\ServiceCategoryFactory;
use Database\Factories\ServiceFactory;
use Faker\Generator;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use LogicException;

class DemoSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        $expectedDatabase = config('demo.database_name');

        if (
            ! app()->environment(['local', 'testing'])
            && (! config('demo.enabled')
                || ! is_string($expectedDatabase)
                || $expectedDatabase === ''
                || DB::connection()->getDatabaseName() !== $expectedDatabase)
        ) {
            throw new LogicException(
                'Demo data requires demo mode and its explicitly configured database.',
            );
        }

        $this->call(RolePermissionSeeder::class);

        $accounts = config('demo.accounts');
        $this->seedUser(
            $accounts['admin']['name'],
            $accounts['admin']['email'],
            $accounts['admin']['username'],
            'admin',
        );
        $mechanic = $this->seedUser(
            $accounts['mechanic']['name'],
            $accounts['mechanic']['email'],
            $accounts['mechanic']['username'],
            'mechanic',
        );
        $client = $this->seedUser(
            $accounts['client']['name'],
            $accounts['client']['email'],
            $accounts['client']['username'],
            'client',
        );

        app(Generator::class)->unique(true);
        $parts = Part::factory()->count(9)->create();
        $services = $this->seedServiceCatalog();

        if ($services->isEmpty()) {
            throw new LogicException('Service catalog cannot be empty.');
        }

        $vehicles = Vehicle::factory(9)->create([
            'user_id' => $client->id,
        ]);

        foreach ($vehicles as $index => $vehicle) {
            $status = match (true) {
                $index < 6 => 'completed',
                $index < 8 => 'pending',
                default => 'cancelled',
            };

            $paidAt = $index < 6
                ? ($index === 5
                    ? now()->subMinutes(30)
                    : now()->startOfMonth()
                        ->subMonths(5 - $index)
                        ->addDays(11)
                        ->setTime(14, 0))
                : null;

            $startDate = $paidAt
                ? $paidAt->copy()->subDays(3)
                : now()->subDays(7 - ($index - 6) * 2);

            $appointment = Appointment::factory()->create([
                'vehicle_id' => $vehicle->id,
                'user_id' => $vehicle->user_id,
                'status' => 'completed',
                'appointment_at' => $startDate->copy()->subDay(),
            ]);

            $selectedServices = $services->random(
                min($index + 1, $services->count())
            );

            $appointment->services()->attach(
                $selectedServices->modelKeys()
            );

            $repairOrder = RepairOrder::factory()->create([
                'appointment_id' => $appointment->id,
                'mechanic_id' => $mechanic->id,
                'status' => $status,
                'start_date' => $startDate,
                'completion_date' => $paidAt,
            ]);

            if ($status === 'cancelled') {
                continue;
            }

            $repairOrder->services()->attach(
                $selectedServices->modelKeys()
            );

            $availableParts = $parts->filter(
                fn (Part $part) => $part->stock_quantity > 0
            );

            if ($availableParts->isNotEmpty()) {
                $selectedParts = $availableParts->random(
                    min(($index % 3) + 1, $availableParts->count())
                );

                $partsWithQuantity = [];

                foreach ($selectedParts as $part) {
                    $quantity = min(
                        ($index % 3) + 1,
                        (int) $part->stock_quantity
                    );

                    $partsWithQuantity[$part->id] = [
                        'quantity' => $quantity,
                    ];

                    $part->decrement('stock_quantity', $quantity);
                    $part->refresh();
                }

                $repairOrder->parts()->attach($partsWithQuantity);
            }

            if ($status === 'completed') {
                $repairOrder->load(['services', 'parts']);

                $repairOrder->payments()->create([
                    'amount' => number_format(
                        $repairOrder->total_cost,
                        2,
                        '.',
                        ''
                    ),
                    'status' => 'completed',
                    'created_at' => $paidAt,
                    'updated_at' => $paidAt,
                ]);
            }
        }
        $additionalVehicles = Vehicle::factory(4)->create([
            'user_id' => $client->id,
        ]);

        foreach ($additionalVehicles as $index => $vehicle) {
            $scheduled = $index < 2;

            $appointment = Appointment::factory()->create([
                'vehicle_id' => $vehicle->id,
                'user_id' => $vehicle->user_id,
                'status' => $scheduled ? 'scheduled' : 'cancelled',
                'appointment_at' => $scheduled
                    ? now()->addDays($index + 1)->setTime(10 + $index * 2, 0)
                    : now()->subDays($index + 1)->setTime(10, 0),
            ]);

            $appointment->services()->attach(
                $services->random(
                    min(2, $services->count())
                )->modelKeys()
            );
        }
    }

    /**
     * @return Collection<int, Service>
     */
    private function seedServiceCatalog(): Collection
    {
        $services = new Collection;

        foreach (ServiceFactory::CATALOG as $categoryName => $definitions) {
            $category = ServiceCategory::firstOrCreate(
                ['name' => $categoryName],
                ['description' => ServiceCategoryFactory::CATALOG[$categoryName]],
            );

            foreach ($definitions as $definition) {
                $services->push(Service::updateOrCreate(
                    ['name' => $definition['name']],
                    [...$definition, 'category_id' => $category->id],
                ));
            }
        }

        return $services;
    }

    private function seedUser(string $name, string $email, string $username, string $role): User
    {
        $user = User::updateOrCreate(
            ['email' => $email],
            [
                'name' => $name,
                'username' => $username,
                'password' => bcrypt(config('demo.default_password')),
            ],
        );

        $user->forceFill([
            'email_verified_at' => now(),
        ])->save();

        if (! $user->number) {
            $user->forceFill([
                'number' => fake()->unique()->numerify('+370########'),
            ])->save();
        }

        $user->syncRoles($role);

        return $user;
    }
}
