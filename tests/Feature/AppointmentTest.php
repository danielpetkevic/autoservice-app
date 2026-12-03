<?php

use App\Models\Appointment;
use App\Models\RepairOrder;
use App\Models\Service;
use App\Models\User;
use App\Models\Vehicle;
use Database\Seeders\RolePermissionSeeder;
use Inertia\Testing\AssertableInertia;

beforeEach(function () {
    $this->seed(RolePermissionSeeder::class);
});

describe('appointment visibility', function () {
    test('admins can see appointments for all clients', function () {
        $admin = User::factory()->admin()->create();
        $firstClient = User::factory()->client()->create();
        $secondClient = User::factory()->client()->create();
        $firstVehicle = Vehicle::factory()->for($firstClient)->create();
        $secondVehicle = Vehicle::factory()->for($secondClient)->create();
        $firstAppointment = Appointment::factory()
            ->for($firstClient)
            ->for($firstVehicle)
            ->create(['appointment_at' => now()->addDay()]);
        $secondAppointment = Appointment::factory()
            ->for($secondClient)
            ->for($secondVehicle)
            ->create(['appointment_at' => now()->addDays(2)]);

        $this->actingAs($admin)
            ->get(route('appointments.index'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('appointments/index')
                ->has('appointments.data', 2)
                ->where('appointments.data.0.id', $secondAppointment->id)
                ->where('appointments.data.1.id', $firstAppointment->id)
            );
    });

    test('clients see only their own appointments', function () {
        $client = User::factory()->client()->create();
        $otherClient = User::factory()->client()->create();
        $ownVehicle = Vehicle::factory()->for($client)->create();
        $otherVehicle = Vehicle::factory()->for($otherClient)->create();
        $ownAppointment = Appointment::factory()
            ->for($client)
            ->for($ownVehicle)
            ->create();
        Appointment::factory()
            ->for($otherClient)
            ->for($otherVehicle)
            ->create();

        $this->actingAs($client)
            ->get(route('appointments.index'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('appointments/index')
                ->has('appointments.data', 1)
                ->where('appointments.data.0.id', $ownAppointment->id)
            );
    });

    test('admins can manage appointment status from the edit page', function () {
        $admin = User::factory()->admin()->create();
        $client = User::factory()->client()->create();
        $vehicle = Vehicle::factory()->for($client)->create();
        $appointment = Appointment::factory()
            ->for($client)
            ->for($vehicle)
            ->create(['status' => 'scheduled']);

        $this->actingAs($admin)
            ->get(route('appointments.edit', $appointment))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('appointments/edit')
                ->where('canManage', true)
            );
    });
});

describe('appointment creation', function () {
    test('clients create appointments for their vehicles and selected active services', function () {
        $client = User::factory()->client()->create();
        $vehicle = Vehicle::factory()->for($client)->create();
        $service = Service::factory()->create(['is_active' => true]);
        $appointmentAt = now()->addDay()->toDateTimeString();

        $this->actingAs($client)
            ->post(route('appointments.store'), [
                'vehicle_id' => $vehicle->id,
                'appointment_at' => $appointmentAt,
                'notes' => 'Check the brakes',
                'services' => [$service->id],
            ])
            ->assertRedirect(route('appointments.index'));

        $this->assertDatabaseHas('appointments', [
            'user_id' => $client->id,
            'vehicle_id' => $vehicle->id,
            'appointment_at' => $appointmentAt,
            'status' => 'scheduled',
            'notes' => 'Check the brakes',
        ]);

        $appointment = Appointment::query()->sole();
        expect($appointment->services()->pluck('services.id')->all())
            ->toBe([$service->id]);
    });

    test('clients cannot book a past appointment or inactive service', function () {
        $client = User::factory()->client()->create();
        $vehicle = Vehicle::factory()->for($client)->create();
        $inactiveService = Service::factory()->create(['is_active' => false]);

        $this->actingAs($client)
            ->from(route('appointments.create'))
            ->post(route('appointments.store'), [
                'vehicle_id' => $vehicle->id,
                'appointment_at' => now()->subDay()->toDateTimeString(),
                'services' => [$inactiveService->id],
            ])
            ->assertRedirect(route('appointments.create'))
            ->assertSessionHasErrors(['appointment_at', 'services.0']);

        $this->assertDatabaseCount('appointments', 0);
    });

    test('clients cannot book another clients vehicle', function () {
        $client = User::factory()->client()->create();
        $otherClient = User::factory()->client()->create();
        $otherVehicle = Vehicle::factory()->for($otherClient)->create();

        $this->actingAs($client)
            ->from(route('appointments.create'))
            ->post(route('appointments.store'), [
                'vehicle_id' => $otherVehicle->id,
                'appointment_at' => now()->addDay()->toDateTimeString(),
            ])
            ->assertRedirect(route('appointments.create'))
            ->assertSessionHasErrors('vehicle_id');

        $this->assertDatabaseCount('appointments', 0);
    });
});

describe('appointment updates and status changes', function () {
    test('clients can update their scheduled appointment details and services', function () {
        $client = User::factory()->client()->create();
        $vehicle = Vehicle::factory()->for($client)->create();
        $oldService = Service::factory()->create(['is_active' => true]);
        $newService = Service::factory()->create(['is_active' => true]);
        $appointment = Appointment::factory()
            ->for($client)
            ->for($vehicle)
            ->create([
                'status' => 'scheduled',
                'appointment_at' => now()->addDays(2),
            ]);
        $appointment->services()->attach($oldService);

        $appointmentAt = now()->addDays(3)->toDateTimeString();

        $this->actingAs($client)
            ->put(route('appointments.update', $appointment), [
                'vehicle_id' => $vehicle->id,
                'appointment_at' => $appointmentAt,
                'notes' => 'Inspect the warning light',
                'services' => [$newService->id],
            ])
            ->assertRedirect(route('appointments.index'));

        $this->assertDatabaseHas('appointments', [
            'id' => $appointment->id,
            'user_id' => $client->id,
            'appointment_at' => $appointmentAt,
            'status' => 'scheduled',
            'notes' => 'Inspect the warning light',
        ]);
        expect($appointment->fresh()->services()->pluck('services.id')->all())
            ->toBe([$newService->id]);
    });

    test('admins can complete a scheduled appointment only once', function () {
        $this->travelTo('2025-05-15 09:00:00');
        $admin = User::factory()->admin()->create();
        $client = User::factory()->client()->create();
        $vehicle = Vehicle::factory()->for($client)->create();
        $appointment = Appointment::factory()
            ->for($client)
            ->for($vehicle)
            ->create([
                'status' => 'scheduled',
                'appointment_at' => now()->addDay(),
            ]);

        $this->actingAs($admin)
            ->from(route('appointments.edit', $appointment))
            ->patch(route('appointments.update-status', $appointment), [
                'status' => 'completed',
            ])
            ->assertRedirect(route('appointments.edit', $appointment));

        $this->assertDatabaseHas('appointments', [
            'id' => $appointment->id,
            'status' => 'completed',
        ]);

        $this->from(route('appointments.edit', $appointment))
            ->patch(route('appointments.update-status', $appointment), [
                'status' => 'cancelled',
            ])
            ->assertRedirect(route('appointments.edit', $appointment))
            ->assertSessionHas('error', 'flash.appointment_invalid_status');

        $this->assertDatabaseHas('appointments', [
            'id' => $appointment->id,
            'status' => 'completed',
        ]);
    });

    test('clients can cancel their own scheduled appointment', function () {
        $client = User::factory()->client()->create();
        $vehicle = Vehicle::factory()->for($client)->create();
        $appointment = Appointment::factory()
            ->for($client)
            ->for($vehicle)
            ->create(['status' => 'scheduled']);

        $this->actingAs($client)
            ->patch(route('appointments.cancel-status', $appointment), [
                'status' => 'cancelled',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('appointments', [
            'id' => $appointment->id,
            'status' => 'cancelled',
        ]);
    });
});

describe('appointment authorization', function () {
    test('clients cannot edit another clients appointment', function () {
        $client = User::factory()->client()->create();
        $otherClient = User::factory()->client()->create();
        $ownVehicle = Vehicle::factory()->for($client)->create();
        $vehicle = Vehicle::factory()->for($otherClient)->create();
        $appointment = Appointment::factory()
            ->for($otherClient)
            ->for($vehicle)
            ->create(['status' => 'scheduled']);

        $this->actingAs($client)
            ->put(route('appointments.update', $appointment), [
                'vehicle_id' => $ownVehicle->id,
                'appointment_at' => now()->addDay()->toDateTimeString(),
            ])
            ->assertForbidden();

        $this->assertDatabaseHas('appointments', [
            'id' => $appointment->id,
            'user_id' => $otherClient->id,
            'status' => 'scheduled',
        ]);
    });

    test('mechanics cannot view the appointment index', function () {
        $mechanic = User::factory()->mechanic()->create();

        $this->actingAs($mechanic)
            ->get(route('appointments.index'))
            ->assertForbidden();
    });

    test('appointments with repair orders cannot be deleted', function () {
        $client = User::factory()->client()->create();
        $mechanic = User::factory()->mechanic()->create();
        $vehicle = Vehicle::factory()->for($client)->create();
        $appointment = Appointment::factory()
            ->for($client)
            ->for($vehicle)
            ->create();
        RepairOrder::factory()
            ->for($appointment)
            ->for($mechanic, 'mechanic')
            ->create();

        $this->actingAs(User::factory()->admin()->create())
            ->delete(route('appointments.destroy', $appointment))
            ->assertForbidden();

        $this->assertModelExists($appointment);
    });
});
