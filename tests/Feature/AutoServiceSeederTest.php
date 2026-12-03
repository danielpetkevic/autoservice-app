<?php

use App\Models\Appointment;
use App\Models\Payment;
use App\Models\RepairOrder;
use App\Models\Service;
use App\Models\User;
use App\Models\Vehicle;
use Database\Factories\ServiceFactory;
use Database\Seeders\DemoSeeder;

describe('seeded data integrity', function () {
    test('seeds records with valid relationships', function () {
        $this->seed(DemoSeeder::class);

        expect(User::query()->count())->toBeGreaterThan(0)
            ->and(Vehicle::query()->count())->toBeGreaterThan(0)
            ->and(Vehicle::query()->whereDoesntHave('user')->count())->toBe(0)
            ->and(Appointment::query()
                ->whereDoesntHave('vehicle')
                ->orWhereDoesntHave('user')
                ->count())->toBe(0)
            ->and(RepairOrder::query()
                ->whereDoesntHave('appointment')
                ->orWhereDoesntHave('mechanic')
                ->count())->toBe(0)
            ->and(Payment::query()->whereDoesntHave('repairOrder')->count())->toBe(0);
    });
});

describe('seeded service catalog', function () {
    test('matches the service definitions and category assignments', function () {
        $this->seed(DemoSeeder::class);

        $expectedCatalog = collect(ServiceFactory::CATALOG)
            ->flatMap(fn (array $definitions, string $categoryName) => collect($definitions)
                ->mapWithKeys(fn (array $definition) => [
                    $definition['name'] => $categoryName,
                ]))
            ->sortKeys()
            ->all();

        $actualCatalog = Service::query()
            ->with('serviceCategory')
            ->get()
            ->mapWithKeys(fn (Service $service) => [
                $service->name => $service->serviceCategory?->name,
            ])
            ->sortKeys()
            ->all();

        expect($actualCatalog)->toBe($expectedCatalog);
    });
});
