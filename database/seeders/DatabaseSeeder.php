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
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use LogicException;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call(RolePermissionSeeder::class);

        $this->seedUser('Admin User', 'admin@example.com', 'admin', 'admin');

        $mechanic = $this->seedUser(
            'Mechanic User',
            'mechanic@example.com',
            'mechanic',
            'mechanic'
        );

        $client = $this->seedUser(
            'Customer User',
            'client@example.com',
            'client',
            'client'
        );

        $this->seedUser('Daniel', 'daniel@example.com', 'daniel', 'admin');
        $this->seedUser('Client 2', 'client2@example.com', 'client2', 'client');

        $parts = Part::factory(10)->create();
        $services = $this->seedServiceCatalog();

        if ($services->isEmpty()) {
            throw new LogicException('Service catalog cannot be empty.');
        }

        $vehicles = Vehicle::factory(5)->create([
            'user_id' => $client->id,
        ]);

        foreach ($vehicles as $index => $vehicle) {
            $hasRepairOrder = $index >= 2;

            $appointment = Appointment::factory()->create([
                'vehicle_id' => $vehicle->id,
                'user_id' => $vehicle->user_id,
                'status' => $hasRepairOrder ? 'completed' : 'scheduled',
            ]);

            $appointmentServices = $services->random(
                random_int(1, max(1, min(3, $services->count())))
            );

            $appointment->services()->attach(
                $appointmentServices->modelKeys()
            );

            if (! $hasRepairOrder) {
                continue;
            }

            $repairStatus = match ($index) {
                2 => 'in_progress',
                3 => 'pending',
                4 => 'completed',
                default => 'completed',
            };

            $repairOrder = RepairOrder::factory()->create([
                'appointment_id' => $appointment->id,
                'mechanic_id' => $mechanic->id,
                'status' => $repairStatus,
                'completion_date' => $repairStatus === 'completed'
                    ? now()
                    : null,
            ]);

            $performedServices = $appointmentServices->random(
                random_int(1, $appointmentServices->count())
            );

            $repairOrder->services()->attach(
                $performedServices->modelKeys()
            );

            $availableParts = $parts->filter(
                fn (Part $part) => $part->stock_quantity > 0
            );

            if ($availableParts->isNotEmpty()) {
                $selectedParts = $availableParts->random(
                    random_int(1, max(1, min(3, $availableParts->count())))
                );

                $partsWithQuantity = [];

                foreach ($selectedParts as $part) {
                    $quantity = random_int(
                        1,
                        min(2, (int) $part->stock_quantity)
                    );

                    $partsWithQuantity[$part->id] = [
                        'quantity' => $quantity,
                    ];

                    $part->decrement('stock_quantity', $quantity);
                    $part->refresh();
                }

                $repairOrder->parts()->attach($partsWithQuantity);
            }

            if ($repairStatus === 'completed') {
                $repairOrder->load(['services', 'parts']);

                $repairOrder->payments()->create([
                    'amount' => number_format(
                        $repairOrder->total_cost,
                        2,
                        '.',
                        ''
                    ),
                    'status' => 'completed',
                ]);
            }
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
        $user = User::firstOrCreate(
            ['email' => $email],
            [
                'name' => $name,
                'username' => $username,
                'email' => $email,
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
            ],
        );

        if (! $user->number) {
            $user->forceFill([
                'number' => fake()->unique()->numerify('+370########'),
            ])->save();
        }

        $user->assignRole($role);

        return $user;
    }
}
