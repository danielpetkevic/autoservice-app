<?php

use App\Models\Appointment;
use App\Models\Part;
use App\Models\Payment;
use App\Models\RepairOrder;
use App\Models\Service;
use App\Models\User;
use App\Models\Vehicle;
use Inertia\Testing\AssertableInertia;

describe('guest dashboard access', function () {
    test('guests are redirected to login', function () {
        $this->get(route('dashboard'))
            ->assertRedirect(route('login'));
    });
});

describe('admin dashboard', function () {
    test('reports date-bounded operational and financial totals', function () {
        $this->travelTo('2025-05-15 09:00:00');
        $admin = User::factory()->admin()->create();
        $client = User::factory()->client()->create();
        $mechanic = User::factory()->mechanic()->create();

        $todayVehicle = Vehicle::factory()->for($client)->create();
        Appointment::factory()
            ->for($client)
            ->for($todayVehicle)
            ->create([
                'status' => 'scheduled',
                'appointment_at' => now()->setTime(8, 0),
            ]);
        $upcomingAppointment = Appointment::factory()
            ->for($client)
            ->for($todayVehicle)
            ->create([
                'status' => 'scheduled',
                'appointment_at' => now()->setTime(10, 0),
            ]);
        $yesterdayVehicle = Vehicle::factory()->for($client)->create();
        Appointment::factory()
            ->for($client)
            ->for($yesterdayVehicle)
            ->create([
                'status' => 'completed',
                'appointment_at' => now()->subDay(),
            ]);

        $activeVehicle = Vehicle::factory()->for($client)->create();
        $activeAppointment = Appointment::factory()
            ->for($client)
            ->for($activeVehicle)
            ->create(['status' => 'completed']);
        $activeOrder = RepairOrder::factory()
            ->for($activeAppointment)
            ->for($mechanic, 'mechanic')
            ->create(['status' => 'in_progress']);

        $pendingVehicle = Vehicle::factory()->for($client)->create();
        $pendingAppointment = Appointment::factory()
            ->for($client)
            ->for($pendingVehicle)
            ->create(['status' => 'completed']);
        $pendingOrder = RepairOrder::factory()
            ->for($pendingAppointment)
            ->for($mechanic, 'mechanic')
            ->create(['status' => 'pending']);
        $service = Service::factory()->create(['price' => 100]);
        $part = Part::factory()->create([
            'price' => 10,
            'stock_quantity' => 3,
        ]);
        $pendingOrder->services()->attach($service);
        $pendingOrder->parts()->attach($part, ['quantity' => 2]);

        foreach ([
            ['amount' => 50, 'created_at' => now()->startOfMonth()],
            ['amount' => 25, 'created_at' => now()->endOfMonth()],
        ] as $payment) {
            Payment::factory()
                ->for($pendingOrder)
                ->create([
                    'amount' => $payment['amount'],
                    'method' => 'card',
                    'status' => 'completed',
                    'created_at' => $payment['created_at'],
                    'updated_at' => $payment['created_at'],
                ]);
        }
        Payment::factory()
            ->for($activeOrder)
            ->create([
                'amount' => 500,
                'method' => 'card',
                'status' => 'completed',
                'created_at' => now()->subMonth()->endOfMonth(),
            ]);
        Payment::factory()
            ->for($pendingOrder)
            ->create([
                'amount' => 900,
                'method' => null,
                'status' => 'failed',
                'created_at' => now()->startOfMonth(),
            ]);

        $this->actingAs($admin)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('dashboard/admin')
                ->where('stats.appointments_today', 2)
                ->where('stats.active_repairs', 1)
                ->where('stats.monthly_revenue', 75)
                ->where('stats.pending_payments', 45)
                ->where('stats.pending_count', 1)
                ->has('revenueChart', 6)
                ->where('revenueChart.5.revenue', 75)
                ->has('upcomingAppointments', 1)
                ->where('upcomingAppointments.0.id', $upcomingAppointment->id)
                ->has('pendingRepairs', 1)
                ->where('pendingRepairs.0.id', $pendingOrder->id)
                ->has('lowStockParts', 1)
                ->where('lowStockParts.0.id', $part->id)
            );
    });
});

describe('mechanic dashboard', function () {
    test('shows only repairs assigned to the signed-in mechanic', function () {
        $mechanic = User::factory()->mechanic()->create();
        $otherMechanic = User::factory()->mechanic()->create();
        $client = User::factory()->client()->create();
        $ownVehicle = Vehicle::factory()->for($client)->create();
        $otherVehicle = Vehicle::factory()->for($client)->create();
        $ownAppointment = Appointment::factory()->for($client)->for($ownVehicle)->create();
        $otherAppointment = Appointment::factory()->for($client)->for($otherVehicle)->create();
        $ownRepair = RepairOrder::factory()
            ->for($ownAppointment)
            ->for($mechanic, 'mechanic')
            ->create(['status' => 'in_progress']);
        RepairOrder::factory()
            ->for($otherAppointment)
            ->for($otherMechanic, 'mechanic')
            ->create(['status' => 'in_progress']);

        $this->actingAs($mechanic)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('dashboard/mechanic')
                ->where('stats.assigned_repairs', 1)
                ->where('stats.active_repairs', 1)
                ->has('currentRepairs', 1)
                ->where('currentRepairs.0.id', $ownRepair->id)
                ->has('recentRepairs', 1)
                ->where('recentRepairs.0.id', $ownRepair->id)
            );
    });
});

describe('client dashboard', function () {
    test('shows only the clients vehicles and upcoming appointments', function () {
        $this->travelTo('2025-05-15 09:00:00');
        $client = User::factory()->client()->create(['name' => 'Client User']);
        $otherClient = User::factory()->client()->create();
        $vehicle = Vehicle::factory()->for($client)->create();
        $otherVehicle = Vehicle::factory()->for($otherClient)->create();
        $appointment = Appointment::factory()
            ->for($client)
            ->for($vehicle)
            ->create([
                'status' => 'scheduled',
                'appointment_at' => now()->addDay(),
            ]);
        Appointment::factory()
            ->for($otherClient)
            ->for($otherVehicle)
            ->create([
                'status' => 'scheduled',
                'appointment_at' => now()->addDay(),
            ]);

        $this->actingAs($client)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('dashboard/client')
                ->where('name', 'Client User')
                ->where('stats.vehicles_count', 1)
                ->where('stats.upcoming_appointments', 1)
                ->has('myVehicles', 1)
                ->where('myVehicles.0.id', $vehicle->id)
                ->has('upcomingAppointments', 1)
                ->where('upcomingAppointments.0.id', $appointment->id)
            );
    });
});
