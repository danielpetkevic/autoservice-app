<?php

use App\Models\Appointment;
use App\Models\RepairOrder;
use App\Models\Service;
use App\Models\ServiceCategory;
use App\Models\User;
use App\Models\Vehicle;
use Database\Seeders\RolePermissionSeeder;
use Inertia\Testing\AssertableInertia;

beforeEach(function () {
    $this->seed(RolePermissionSeeder::class);
});

test('the repair order list includes services directly', function () {
    $admin = User::factory()->admin()->create();
    $mechanic = User::factory()->mechanic()->create();
    $client = User::factory()->client()->create();
    $vehicle = Vehicle::factory()->for($client)->create();
    $appointment = Appointment::factory()->for($client)->for($vehicle)->create();
    $category = ServiceCategory::factory()->create();
    $service = Service::factory()->for($category, 'serviceCategory')->create();
    $repairOrder = RepairOrder::factory()->for($appointment)->for($mechanic, 'mechanic')->create();

    $appointment->services()->attach($service);
    $repairOrder->services()->attach($service);

    $this->actingAs($admin)
        ->get(route('repair_orders.index'))
        ->assertOk()
        ->assertInertia(
            fn (AssertableInertia $page) => $page
                ->component('repair_orders/index')
                ->has('repairOrders.data.0.services', 1)
                ->where('repairOrders.data.0.services.0.id', $service->id)
                ->where('repairOrders.data.0.services.0.name', $service->name)
                ->missing('repairOrders.data.0.services.0.service')
        );
});

test('the repair order form lists unassigned appointments and mechanics', function () {
    $admin = User::factory()->admin()->create();
    $mechanic = User::factory()->mechanic()->create();
    $client = User::factory()->client()->create();
    $vehicle = Vehicle::factory()->for($client)->create();
    $availableAppointment = Appointment::factory()->for($client)->for($vehicle)->create();
    $assignedAppointment = Appointment::factory()->for($client)->for($vehicle)->create();
    RepairOrder::factory()->for($assignedAppointment)->for($mechanic, 'mechanic')->create();

    $this->actingAs($admin)
        ->get(route('repair_orders.create'))
        ->assertOk()
        ->assertInertia(
            fn (AssertableInertia $page) => $page
                ->component('repair_orders/create')
                ->has('appointments', 1)
                ->where('appointments.0.id', $availableAppointment->id)
                ->where('appointments.0.vehicle.license_plate', $vehicle->license_plate)
                ->has('mechanics', 1)
                ->where('mechanics.0.id', $mechanic->id)
        );
});

test('an admin can create a repair order from an appointment', function () {
    $admin = User::factory()->admin()->create();
    $mechanic = User::factory()->mechanic()->create();
    $client = User::factory()->client()->create();
    $vehicle = Vehicle::factory()->for($client)->create();
    $appointment = Appointment::factory()->for($client)->for($vehicle)->create();
    $details = [
        'appointment_id' => $appointment->id,
        'mechanic_id' => $mechanic->id,
        'diagnosis' => 'Worn front brake pads',
        'repair_notes' => 'Replaced the front brake pads.',
        'start_date' => '2026-11-24',
        'completion_date' => '2026-11-25',
    ];

    $this->actingAs($admin)
        ->post(route('repair_orders.store'), $details)
        ->assertSessionHasNoErrors()
        ->assertRedirectToRoute('repair_orders.index')
        ->assertSessionHas('success', 'flash.repair_order_created');

    $this->assertDatabaseHas('repair_orders', [
        ...$details,
        'status' => 'in_progress',
    ]);

    $this->from(route('repair_orders.create'))
        ->post(route('repair_orders.store'), $details)
        ->assertSessionHasErrors('appointment_id');

    $this->assertDatabaseCount('repair_orders', 1);
});

test('the repair order form rejects an invalid mechanic and date range', function () {
    $admin = User::factory()->admin()->create();
    $client = User::factory()->client()->create();
    $vehicle = Vehicle::factory()->for($client)->create();
    $appointment = Appointment::factory()->for($client)->for($vehicle)->create();

    $this->actingAs($admin)
        ->from(route('repair_orders.create'))
        ->post(route('repair_orders.store'), [
            'appointment_id' => $appointment->id,
            'mechanic_id' => $client->id,
            'start_date' => '2026-11-25',
            'completion_date' => '2026-11-24',
        ])
        ->assertRedirectToRoute('repair_orders.create')
        ->assertSessionHasErrors(['mechanic_id', 'completion_date']);

    $this->assertDatabaseCount('repair_orders', 0);
});

test('clients cannot open or submit the repair order form', function () {
    $client = User::factory()->client()->create();

    $this->actingAs($client)->get(route('repair_orders.create'))->assertForbidden();
    $this->actingAs($client)->post(route('repair_orders.store'))->assertForbidden();

    $this->assertDatabaseCount('repair_orders', 0);
});
