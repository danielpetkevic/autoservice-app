<?php

use App\Models\Appointment;
use App\Models\Part;
use App\Models\Payment;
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

describe('vehicle search', function () {
    test('admins can search vehicles by vehicle details', function () {
        $admin = User::factory()->admin()->create();
        $client = User::factory()->client()->create();
        $matchingVehicle = Vehicle::factory()
            ->for($client)
            ->create(['brand' => 'Toyota', 'model' => 'Corolla']);
        Vehicle::factory()->for($client)->create(['brand' => 'Honda']);

        $this->actingAs($admin)
            ->get(route('vehicles.index', ['search' => 'Toyota']))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('vehicles/index')
                ->where('filters.search', 'Toyota')
                ->has('vehicles.data', 1)
                ->where('vehicles.data.0.id', $matchingVehicle->id)
            );
    });

    test('vehicle search excludes another clients vehicles', function () {
        $client = User::factory()->client()->create();
        $otherClient = User::factory()->client()->create();
        Vehicle::factory()->for($otherClient)->create(['brand' => 'Toyota']);

        $this->actingAs($client)
            ->get(route('vehicles.index', ['search' => 'Toyota']))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('filters.search', 'Toyota')
                ->has('vehicles.data', 0)
            );
    });
});

describe('appointment search', function () {
    test('admins can search appointments by client name', function () {
        $admin = User::factory()->admin()->create();
        $client = User::factory()->client()->create(['name' => 'Searchable Client']);
        $vehicle = Vehicle::factory()->for($client)->create();
        $appointment = Appointment::factory()
            ->for($client)
            ->for($vehicle)
            ->create();
        $otherClient = User::factory()->client()->create(['name' => 'Other Client']);
        $otherVehicle = Vehicle::factory()->for($otherClient)->create();
        Appointment::factory()->for($otherClient)->for($otherVehicle)->create();

        $this->actingAs($admin)
            ->get(route('appointments.index', ['search' => 'Searchable Client']))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('filters.search', 'Searchable Client')
                ->has('appointments.data', 1)
                ->where('appointments.data.0.id', $appointment->id)
            );
    });
});

describe('repair order search', function () {
    test('admins can search repair orders by diagnosis', function () {
        $admin = User::factory()->admin()->create();
        $client = User::factory()->client()->create();
        $mechanic = User::factory()->mechanic()->create();
        $vehicle = Vehicle::factory()->for($client)->create();
        $appointment = Appointment::factory()->for($client)->for($vehicle)->create();
        $repairOrder = RepairOrder::factory()
            ->for($appointment)
            ->for($mechanic, 'mechanic')
            ->create(['diagnosis' => 'Faulty alternator']);
        $otherAppointment = Appointment::factory()->for($client)->for($vehicle)->create();
        RepairOrder::factory()
            ->for($otherAppointment)
            ->for($mechanic, 'mechanic')
            ->create(['diagnosis' => 'Worn brake pads']);

        $this->actingAs($admin)
            ->get(route('repair_orders.index', ['search' => 'alternator']))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('filters.search', 'alternator')
                ->has('repairOrders.data', 1)
                ->where('repairOrders.data.0.id', $repairOrder->id)
            );
    });

    test('mechanics search only their assigned repair orders', function () {
        $mechanic = User::factory()->mechanic()->create();
        $otherMechanic = User::factory()->mechanic()->create();
        $client = User::factory()->client()->create();
        $vehicle = Vehicle::factory()->for($client)->create();
        $ownAppointment = Appointment::factory()->for($client)->for($vehicle)->create();
        $otherAppointment = Appointment::factory()->for($client)->for($vehicle)->create();
        $ownRepairOrder = RepairOrder::factory()
            ->for($ownAppointment)
            ->for($mechanic, 'mechanic')
            ->create(['diagnosis' => 'Alternator failure']);
        RepairOrder::factory()
            ->for($otherAppointment)
            ->for($otherMechanic, 'mechanic')
            ->create(['diagnosis' => 'Alternator failure']);

        $this->actingAs($mechanic)
            ->get(route('repair_orders.index', ['search' => 'alternator']))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('filters.search', 'alternator')
                ->has('repairOrders.data', 1)
                ->where('repairOrders.data.0.id', $ownRepairOrder->id)
            );
    });
});

describe('service search', function () {
    test('admins can search services by category', function () {
        $admin = User::factory()->admin()->create();
        $matchingCategory = ServiceCategory::factory()->create([
            'name' => 'Engine diagnostics',
        ]);
        $otherCategory = ServiceCategory::factory()->create([
            'name' => 'Brake service',
        ]);
        $matchingService = Service::factory()
            ->for($matchingCategory, 'serviceCategory')
            ->create(['name' => 'Computer scan']);
        Service::factory()
            ->for($otherCategory, 'serviceCategory')
            ->create(['name' => 'Brake inspection']);

        $this->actingAs($admin)
            ->get(route('services.index', ['search' => 'Engine diagnostics']))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('filters.search', 'Engine diagnostics')
                ->has('services.data', 1)
                ->where('services.data.0.id', $matchingService->id)
            );
    });
});

describe('service category search', function () {
    test('admins can search service categories by description', function () {
        $admin = User::factory()->admin()->create();
        $matchingCategory = ServiceCategory::factory()->create([
            'name' => 'Category A',
            'description' => 'Electrical system diagnostics',
        ]);
        ServiceCategory::factory()->create([
            'name' => 'Category B',
            'description' => 'Routine inspections',
        ]);

        $this->actingAs($admin)
            ->get(route('service_categories.index', ['search' => 'Electrical']))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('filters.search', 'Electrical')
                ->has('categories.data', 1)
                ->where('categories.data.0.id', $matchingCategory->id)
            );
    });

    test('pagination retains the category search term', function () {
        $admin = User::factory()->admin()->create();

        foreach (range(1, 13) as $index) {
            ServiceCategory::query()->create([
                'name' => "Search category {$index}",
                'description' => 'Matching search category',
            ]);
        }

        $this->actingAs($admin)
            ->get(route('service_categories.index', ['search' => 'Search category']))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('filters.search', 'Search category')
                ->has('categories.data', 12)
                ->where('categories.links', fn ($links) => collect($links)->contains(
                    fn (array $link) => is_string($link['url'])
                        && str_contains(urldecode($link['url']), 'search=Search category')
                ))
            );
    });
});

describe('part search', function () {
    test('admins can search parts by SKU', function () {
        $admin = User::factory()->admin()->create();
        $matchingPart = Part::factory()->create(['sku' => 'OIL-FILTER-987']);
        Part::factory()->create(['sku' => 'BRAKE-PADS-654']);

        $this->actingAs($admin)
            ->get(route('parts.index', ['search' => 'OIL-FILTER-987']))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('filters.search', 'OIL-FILTER-987')
                ->has('parts.data', 1)
                ->where('parts.data.0.id', $matchingPart->id)
            );
    });
});

describe('payment search', function () {
    test('admins can search payments by repair order identifier', function () {
        $admin = User::factory()->admin()->create();
        $client = User::factory()->client()->create();
        $mechanic = User::factory()->mechanic()->create();
        $vehicle = Vehicle::factory()->for($client)->create([
            'brand' => 'Toyota',
            'model' => 'Corolla',
            'license_plate' => 'ABCDEF',
            'vin' => 'ABCDEFGHJKLMNPQRS',
        ]);
        $appointment = Appointment::factory()->for($client)->for($vehicle)->create();
        $matchingRepairOrder = RepairOrder::factory()
            ->for($appointment)
            ->for($mechanic, 'mechanic')
            ->create();
        Payment::factory()->for($matchingRepairOrder)->create();

        $otherAppointment = Appointment::factory()->for($client)->for($vehicle)->create();
        $otherRepairOrder = RepairOrder::factory()
            ->for($otherAppointment)
            ->for($mechanic, 'mechanic')
            ->create();
        Payment::factory()->for($otherRepairOrder)->create();

        $this->actingAs($admin)
            ->get(route('payments.index', ['search' => (string) $matchingRepairOrder->id]))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('filters.search', (string) $matchingRepairOrder->id)
                ->has('payments.data', 1)
                ->where('payments.data.0.repair_order.id', $matchingRepairOrder->id)
            );
    });
});
