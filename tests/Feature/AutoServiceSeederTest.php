<?php

use App\Models\Appointment;
use App\Models\Service;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('database seeder creates valid AutoService data', function () {
    $this->seed();

    expect(User::count())->toBeGreaterThan(0);
    expect(Vehicle::count())->toBeGreaterThan(0);

    expect(
        Vehicle::whereDoesntHave('user')->count()
    )->toBe(0);

    expect(
        Appointment::whereDoesntHave('vehicle')->count()
    )->toBe(0);

    $catalog = Service::query()->with('serviceCategory')->get();

    expect($catalog)->toHaveCount(10);
    expect($catalog->mapWithKeys(fn (Service $service) => [
        $service->name => $service->serviceCategory?->name,
    ])->sortKeys()->all())->toBe([
        'Air conditioning service' => 'Diagnostics and air conditioning',
        'Battery test and replacement' => 'Electrical systems',
        'Brake pad replacement' => 'Brakes and suspension',
        'Brake system inspection' => 'Brakes and suspension',
        'Computer diagnostics' => 'Diagnostics and air conditioning',
        'Engine oil and filter change' => 'Routine maintenance',
        'Seasonal vehicle inspection' => 'Routine maintenance',
        'Suspension inspection' => 'Brakes and suspension',
        'Timing belt inspection' => 'Engine and transmission',
        'Wheel alignment' => 'Tires and wheels',
    ]);
});
