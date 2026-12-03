<?php

use App\Models\Appointment;
use App\Models\Part;
use App\Models\RepairOrder;
use App\Models\Service;
use App\Models\User;
use App\Models\Vehicle;
use Database\Seeders\RolePermissionSeeder;
use Inertia\Testing\AssertableInertia;

beforeEach(function () {
    $this->seed(RolePermissionSeeder::class);
});

describe('vehicle listing', function () {
    test('includes vehicle details, appointments, and repair orders', function () {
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
                ->has('vehicles.data', 1)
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
                ->where('vehicles.data.0.repair_orders.0.diagnosis', 'Brake pads worn')
                ->where('vehicles.data.0.repair_orders.0.mechanic.name', $mechanic->name)
                ->where('vehicles.data.0.repair_orders.0.parts.0.quantity', 2)
            );
    });

    test('clients see only their own vehicles', function () {
        $client = User::factory()->client()->create();
        $otherClient = User::factory()->client()->create();
        $ownVehicle = Vehicle::factory()->for($client)->create();
        Vehicle::factory()->for($otherClient)->create();

        $this->actingAs($client)
            ->get(route('vehicles.index'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('vehicles/index')
                ->has('vehicles.data', 1)
                ->where('vehicles.data.0.id', $ownVehicle->id)
            );
    });
});

describe('vehicle creation', function () {
    test('clients create vehicles under their own account', function () {
        $client = User::factory()->client()->create();
        $otherClient = User::factory()->client()->create();

        $this->actingAs($client)
            ->post(route('vehicles.store'), [
                'user_id' => $otherClient->id,
                'brand' => 'Toyota',
                'model' => 'Corolla',
                'year' => 2020,
                'license_plate' => 'ABC123',
                'vin' => '1HGCM82633A123456',
                'mileage' => 50000,
            ])
            ->assertRedirect(route('vehicles.index'));

        $this->assertDatabaseHas('vehicles', [
            'user_id' => $client->id,
            'brand' => 'Toyota',
            'vin' => '1HGCM82633A123456',
        ]);
        $this->assertDatabaseCount('vehicles', 1);
    });

    test('duplicate vins are rejected without creating another vehicle', function () {
        $client = User::factory()->client()->create();
        $existingVehicle = Vehicle::factory()->for($client)->create();

        $this->actingAs($client)
            ->from(route('vehicles.create'))
            ->post(route('vehicles.store'), [
                'brand' => 'Honda',
                'model' => 'Civic',
                'year' => 2020,
                'license_plate' => 'XYZ789',
                'vin' => $existingVehicle->vin,
                'mileage' => 12000,
            ])
            ->assertRedirect(route('vehicles.create'))
            ->assertSessionHasErrors('vin');

        $this->assertDatabaseCount('vehicles', 1);
    });
});

describe('vehicle updating', function () {
    test('invalid changes do not modify the vehicle', function () {
        $client = User::factory()->client()->create();
        $vehicle = Vehicle::factory()->for($client)->create([
            'brand' => 'Toyota',
            'year' => 2020,
        ]);

        $this->actingAs($client)
            ->from(route('vehicles.edit', $vehicle))
            ->put(route('vehicles.update', $vehicle), [
                'brand' => 'Honda',
                'model' => 'Civic',
                'year' => 1800,
                'license_plate' => $vehicle->license_plate,
                'vin' => $vehicle->vin,
                'mileage' => 60000,
            ])
            ->assertRedirect(route('vehicles.edit', $vehicle))
            ->assertSessionHasErrors('year');

        $this->assertDatabaseHas('vehicles', [
            'id' => $vehicle->id,
            'brand' => 'Toyota',
            'year' => 2020,
            'mileage' => $vehicle->mileage,
        ]);
    });
});

describe('vehicle deletion', function () {
    test('clients can delete their own vehicle when it has no appointments', function () {
        $client = User::factory()->client()->create();
        $vehicle = Vehicle::factory()->for($client)->create();

        $this->actingAs($client)
            ->delete(route('vehicles.destroy', $vehicle))
            ->assertRedirect(route('vehicles.index'));

        $this->assertModelMissing($vehicle);
    });

    test('vehicles with appointments cannot be deleted', function () {
        $client = User::factory()->client()->create();
        $vehicle = Vehicle::factory()->for($client)->create();
        Appointment::factory()->for($client)->for($vehicle)->create();

        $this->actingAs($client)
            ->delete(route('vehicles.destroy', $vehicle))
            ->assertForbidden();

        $this->assertModelExists($vehicle);
    });
});

describe('vehicle authorization', function () {
    test('mechanics cannot update vehicles', function () {
        $mechanic = User::factory()->mechanic()->create();
        $vehicle = Vehicle::factory()->create([
            'brand' => 'Toyota',
            'model' => 'Corolla',
        ]);

        $this->actingAs($mechanic)
            ->put(route('vehicles.update', $vehicle), [
                'brand' => 'Honda',
                'model' => 'Civic',
                'year' => 2020,
                'license_plate' => $vehicle->license_plate,
                'vin' => $vehicle->vin,
                'mileage' => 50000,
            ])
            ->assertForbidden();

        $this->assertDatabaseHas('vehicles', [
            'id' => $vehicle->id,
            'brand' => 'Toyota',
            'model' => 'Corolla',
        ]);
    });

    test('clients cannot delete another clients vehicle', function () {
        $owner = User::factory()->client()->create();
        $otherClient = User::factory()->client()->create();
        $vehicle = Vehicle::factory()->for($owner)->create();

        $this->actingAs($otherClient)
            ->delete(route('vehicles.destroy', $vehicle))
            ->assertForbidden();

        $this->assertModelExists($vehicle);
    });

    test('guests cannot access the vehicle index', function () {
        $this->get(route('vehicles.index'))
            ->assertRedirect(route('login'));
    });
});
