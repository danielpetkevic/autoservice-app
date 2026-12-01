<?php

use App\Models\Appointment;
use App\Models\Part;
use App\Models\RepairOrder;
use App\Models\Service;
use App\Models\User;
use App\Models\Vehicle;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed(RolePermissionSeeder::class);
});

test('vehicle index includes vehicle details, appointments, and repair orders', function () {
    $admin = User::factory()->admin()->create();
    $owner = User::factory()->client()->create();
    $mechanic = User::factory()->mechanic()->create();
    $vehicle = Vehicle::factory()->for($owner)->create();
    $service = Service::factory()->create();
    $part = Part::factory()->create();
    $appointment = Appointment::factory()
        ->for($owner)
        ->for($vehicle)
        ->create([
            'status' => 'scheduled',
            'notes' => 'Brake noise',
        ]);

    $appointment->services()->attach($service);

    $repairOrder = RepairOrder::factory()
        ->for($appointment)
        ->for($mechanic, 'mechanic')
        ->create([
            'status' => 'in_progress',
            'diagnosis' => 'Brake pads worn',
            'repair_notes' => 'Replace front brake pads',
        ]);

    $repairOrder->services()->attach($service);
    $repairOrder->parts()->attach($part, ['quantity' => 2]);

    $this->actingAs($admin)
        ->get(route('vehicles.index'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('vehicles/index')
            ->where('vehicles.data.0.brand', $vehicle->brand)
            ->where('vehicles.data.0.model', $vehicle->model)
            ->where('vehicles.data.0.year', $vehicle->year)
            ->where('vehicles.data.0.license_plate', $vehicle->license_plate)
            ->where('vehicles.data.0.vin', $vehicle->vin)
            ->where('vehicles.data.0.mileage', $vehicle->mileage)
            ->where('vehicles.data.0.owner.name', $owner->name)
            ->has('vehicles.data.0.appointments', 1)
            ->where('vehicles.data.0.appointments.0.status', 'scheduled')
            ->where('vehicles.data.0.appointments.0.services.0.name', $service->name)
            ->has('vehicles.data.0.repair_orders', 1)
            ->has('vehicles.data.0.repair_orders.0.appointment_at')
            ->where('vehicles.data.0.repair_orders.0.diagnosis', 'Brake pads worn')
            ->where('vehicles.data.0.repair_orders.0.mechanic.name', $mechanic->name)
            ->where('vehicles.data.0.repair_orders.0.parts.0.quantity', 2)
        );
});
