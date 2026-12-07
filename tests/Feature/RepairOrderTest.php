<?php

use App\Models\Appointment;
use App\Models\Part;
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

describe('repair order listing', function () {
    test('includes services directly on each repair order', function () {
        $admin = User::factory()->admin()->create();
        $mechanic = User::factory()->mechanic()->create();
        $client = User::factory()->client()->create();
        $vehicle = Vehicle::factory()->for($client)->create();
        $appointment = Appointment::factory()->for($client)->for($vehicle)->create();
        $category = ServiceCategory::factory()->create();
        $service = Service::factory()->for($category, 'serviceCategory')->create();
        $repairOrder = RepairOrder::factory()
            ->for($appointment)
            ->for($mechanic, 'mechanic')
            ->create();

        $appointment->services()->attach($service);
        $repairOrder->services()->attach($service);

        $this->actingAs($admin)
            ->get(route('repair_orders.index'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('repair_orders/index')
                ->has('repairOrders.data', 1)
                ->has('repairOrders.data.0.services', 1)
                ->where('repairOrders.data.0.services.0.id', $service->id)
                ->where('repairOrders.data.0.services.0.name', $service->name)
                ->missing('repairOrders.data.0.services.0.service')
            );
    });

    test('mechanics see only repair orders assigned to them', function () {
        $mechanic = User::factory()->mechanic()->create();
        $otherMechanic = User::factory()->mechanic()->create();
        $client = User::factory()->client()->create();
        $vehicle = Vehicle::factory()->for($client)->create();
        $ownAppointment = Appointment::factory()->for($client)->for($vehicle)->create();
        $otherAppointment = Appointment::factory()->for($client)->for($vehicle)->create();
        $ownRepairOrder = RepairOrder::factory()
            ->for($ownAppointment)
            ->for($mechanic, 'mechanic')
            ->create();
        RepairOrder::factory()
            ->for($otherAppointment)
            ->for($otherMechanic, 'mechanic')
            ->create();

        $this->actingAs($mechanic)
            ->get(route('repair_orders.index'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('repair_orders/index')
                ->has('repairOrders.data', 1)
                ->where('repairOrders.data.0.id', $ownRepairOrder->id)
            );
    });

    test('the create form lists only unassigned appointments and mechanics', function () {
        $admin = User::factory()->admin()->create();
        $mechanic = User::factory()->mechanic()->create();
        $client = User::factory()->client()->create();
        $vehicle = Vehicle::factory()->for($client)->create();
        $availableAppointment = Appointment::factory()->for($client)->for($vehicle)->create();
        $assignedAppointment = Appointment::factory()->for($client)->for($vehicle)->create();
        RepairOrder::factory()
            ->for($assignedAppointment)
            ->for($mechanic, 'mechanic')
            ->create();

        $this->actingAs($admin)
            ->get(route('repair_orders.create'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('repair_orders/create')
                ->has('appointments', 1)
                ->where('appointments.0.id', $availableAppointment->id)
                ->where('appointments.0.vehicle.license_plate', $vehicle->license_plate)
                ->has('mechanics', 1)
                ->where('mechanics.0.id', $mechanic->id)
            );
    });
});

describe('repair order creation', function () {
    test('admins can create one repair order per appointment', function () {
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
            'start_date' => now()->toDateString(),
            'completion_date' => now()->addDay()->toDateString(),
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
        $this->assertDatabaseCount('repair_orders', 1);

        $this->from(route('repair_orders.create'))
            ->post(route('repair_orders.store'), $details)
            ->assertSessionHasErrors('appointment_id');

        $this->assertDatabaseCount('repair_orders', 1);
    });

    test('the create form rejects non-mechanics and invalid date ranges', function () {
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
});

describe('repair order updates', function () {
    test('assigned mechanics can update services and part inventory', function () {
        $mechanic = User::factory()->mechanic()->create();
        $client = User::factory()->client()->create();
        $vehicle = Vehicle::factory()->for($client)->create();
        $appointment = Appointment::factory()->for($client)->for($vehicle)->create();
        $oldService = Service::factory()->create(['price' => 80]);
        $newService = Service::factory()->create(['price' => 100]);
        $part = Part::factory()->create([
            'price' => 20,
            'stock_quantity' => 10,
        ]);
        $repairOrder = RepairOrder::factory()
            ->for($appointment)
            ->for($mechanic, 'mechanic')
            ->create([
                'status' => 'in_progress',
                'diagnosis' => 'Initial diagnosis',
            ]);
        $repairOrder->services()->attach($oldService);
        $repairOrder->parts()->attach($part, ['quantity' => 2]);

        $this->actingAs($mechanic)
            ->put(route('repair_orders.update', $repairOrder), [
                'appointment_id' => $appointment->id,
                'mechanic_id' => $mechanic->id,
                'status' => 'in_progress',
                'diagnosis' => 'Updated diagnosis',
                'repair_notes' => 'Replaced the component.',
                'start_date' => now()->subDay()->toDateString(),
                'completion_date' => null,
                'services' => [$newService->id],
                'parts' => [
                    ['part_id' => $part->id, 'quantity' => 4],
                ],
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('repair_orders.index'));

        $this->assertDatabaseHas('repair_orders', [
            'id' => $repairOrder->id,
            'diagnosis' => 'Updated diagnosis',
            'status' => 'in_progress',
        ]);
        $this->assertDatabaseHas('parts', [
            'id' => $part->id,
            'stock_quantity' => 8,
        ]);
        $this->assertDatabaseHas('repair_parts', [
            'repair_order_id' => $repairOrder->id,
            'part_id' => $part->id,
            'quantity' => 4,
        ]);
        $this->assertDatabaseMissing('repair_services', [
            'repair_order_id' => $repairOrder->id,
            'service_id' => $oldService->id,
        ]);
        $this->assertDatabaseHas('repair_services', [
            'repair_order_id' => $repairOrder->id,
            'service_id' => $newService->id,
        ]);
    });

    test('assigned mechanics can update repair orders without optional services or parts', function () {
        $mechanic = User::factory()->mechanic()->create();
        $client = User::factory()->client()->create();
        $vehicle = Vehicle::factory()->for($client)->create();
        $appointment = Appointment::factory()->for($client)->for($vehicle)->create();
        $repairOrder = RepairOrder::factory()
            ->for($appointment)
            ->for($mechanic, 'mechanic')
            ->create([
                'status' => 'in_progress',
                'start_date' => '2026-12-01',
            ]);

        $this->actingAs($mechanic)
            ->put(route('repair_orders.update', $repairOrder), [
                'appointment_id' => $appointment->id,
                'mechanic_id' => $mechanic->id,
                'status' => $repairOrder->status,
                'diagnosis' => 'Inspection completed',
                'start_date' => '2026-12-02',
                'completion_date' => null,
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('repair_orders.index'));

        $this->assertDatabaseHas('repair_orders', [
            'id' => $repairOrder->id,
            'status' => 'in_progress',
            'diagnosis' => 'Inspection completed',
            'start_date' => '2026-12-02',
        ]);
        $this->assertDatabaseCount('repair_services', 0);
        $this->assertDatabaseCount('repair_parts', 0);
    });

    test('repair orders cannot be completed without payment', function () {
        $admin = User::factory()->admin()->create();
        $mechanic = User::factory()->mechanic()->create();
        $client = User::factory()->client()->create();
        $vehicle = Vehicle::factory()->for($client)->create();
        $appointment = Appointment::factory()->for($client)->for($vehicle)->create();
        $service = Service::factory()->create();
        $part = Part::factory()->create();
        $repairOrder = RepairOrder::factory()
            ->for($appointment)
            ->for($mechanic, 'mechanic')
            ->create(['status' => 'in_progress']);

        $this->actingAs($admin)
            ->from(route('repair_orders.edit', $repairOrder))
            ->put(route('repair_orders.update', $repairOrder), [
                'appointment_id' => $appointment->id,
                'mechanic_id' => $mechanic->id,
                'status' => 'completed',
                'diagnosis' => 'Finished repair',
                'start_date' => now()->subDay()->toDateString(),
                'completion_date' => now()->toDateString(),
                'services' => [$service->id],
                'parts' => [
                    ['part_id' => $part->id, 'quantity' => 1],
                ],
            ])
            ->assertRedirect(route('repair_orders.edit', $repairOrder))
            ->assertSessionHasErrors('status');

        $this->assertDatabaseHas('repair_orders', [
            'id' => $repairOrder->id,
            'status' => 'in_progress',
        ]);
    });
});

describe('repair order calculations', function () {
    test('total cost includes service prices and part quantities', function () {
        $client = User::factory()->client()->create();
        $mechanic = User::factory()->mechanic()->create();
        $vehicle = Vehicle::factory()->for($client)->create();
        $appointment = Appointment::factory()->for($client)->for($vehicle)->create();
        $service = Service::factory()->create(['price' => 80]);
        $part = Part::factory()->create(['price' => 12.50]);
        $repairOrder = RepairOrder::factory()
            ->for($appointment)
            ->for($mechanic, 'mechanic')
            ->create();

        $repairOrder->services()->attach($service);
        $repairOrder->parts()->attach($part, ['quantity' => 2]);
        $repairOrder->load(['services', 'parts']);

        expect($repairOrder->services_cost)->toBe(80.0)
            ->and($repairOrder->parts_cost)->toBe(25.0)
            ->and($repairOrder->total_cost)->toBe(105.0);
    });
});

describe('repair order authorization', function () {
    test('mechanics cannot update another mechanics repair order', function () {
        $assignedMechanic = User::factory()->mechanic()->create();
        $otherMechanic = User::factory()->mechanic()->create();
        $client = User::factory()->client()->create();
        $vehicle = Vehicle::factory()->for($client)->create();
        $appointment = Appointment::factory()->for($client)->for($vehicle)->create();
        $service = Service::factory()->create();
        $part = Part::factory()->create();
        $repairOrder = RepairOrder::factory()
            ->for($appointment)
            ->for($assignedMechanic, 'mechanic')
            ->create([
                'status' => 'in_progress',
                'diagnosis' => 'Original diagnosis',
            ]);

        $this->actingAs($otherMechanic)
            ->put(route('repair_orders.update', $repairOrder), [
                'appointment_id' => $appointment->id,
                'mechanic_id' => $assignedMechanic->id,
                'status' => 'in_progress',
                'diagnosis' => 'Unauthorized change',
                'start_date' => now()->subDay()->toDateString(),
                'completion_date' => null,
                'services' => [$service->id],
                'parts' => [
                    ['part_id' => $part->id, 'quantity' => 1],
                ],
            ])
            ->assertForbidden();

        $this->assertDatabaseHas('repair_orders', [
            'id' => $repairOrder->id,
            'mechanic_id' => $assignedMechanic->id,
            'diagnosis' => 'Original diagnosis',
            'status' => 'in_progress',
        ]);
    });

    test('clients cannot open or submit the repair order form', function () {
        $client = User::factory()->client()->create();

        $this->actingAs($client)
            ->get(route('repair_orders.create'))
            ->assertForbidden();
        $this->actingAs($client)
            ->post(route('repair_orders.store'))
            ->assertForbidden();

        $this->assertDatabaseCount('repair_orders', 0);
    });
});
