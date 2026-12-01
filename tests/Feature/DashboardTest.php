<?php

use App\Models\Appointment;
use App\Models\RepairOrder;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('guests are redirected to the login page', function () {
    $this->get(route('dashboard'))
        ->assertRedirect(route('login'));
});

test('admins can visit the admin dashboard with statistics', function () {
    $admin = User::factory()->admin()->create();
    $vehicle = Vehicle::factory()->create(['user_id' => $admin->id]);
    Appointment::factory()->create([
        'user_id' => $admin->id,
        'vehicle_id' => $vehicle->id,
    ]);

    $this->actingAs($admin)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(
            fn ($page) => $page
                ->component('dashboard/admin')
                ->has('stats.appointments_today')
                ->has('stats.active_repairs')
                ->has('stats.monthly_revenue')
                ->has('stats.pending_payments')
                ->has('stats.pending_count')
                ->has('revenueChart', 6)
                ->has('upcomingAppointments')
                ->has('pendingRepairs')
                ->has('lowStockParts')
        );
});

test('mechanics receive only their assigned repair orders', function () {
    $mechanic = User::factory()->mechanic()->create();
    $client = User::factory()->client()->create();
    $vehicle = Vehicle::factory()->create(['user_id' => $client->id]);
    $appointment = Appointment::factory()->create([
        'user_id' => $client->id,
        'vehicle_id' => $vehicle->id,
    ]);
    $assignedRepair = RepairOrder::factory()->create([
        'appointment_id' => $appointment->id,
        'mechanic_id' => $mechanic->id,
        'status' => 'in_progress',
    ]);

    $otherMechanic = User::factory()->mechanic()->create();
    RepairOrder::factory()->create([
        'appointment_id' => $appointment->id,
        'mechanic_id' => $otherMechanic->id,
        'status' => 'in_progress',
    ]);

    $this->actingAs($mechanic)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(
            fn ($page) => $page
                ->component('dashboard/mechanic')
                ->where('stats.assigned_repairs', 1)
                ->has('currentRepairs', 1)
                ->where('currentRepairs.0.id', $assignedRepair->id)
                ->has('recentRepairs', 1)
                ->where('recentRepairs.0.id', $assignedRepair->id)
        );
});

test('clients receive only their vehicles and appointments', function () {
    $client = User::factory()->client()->create([
        'name' => 'Client User',
    ]);
    $vehicle = Vehicle::factory()->create(['user_id' => $client->id]);
    $appointment = Appointment::factory()->create([
        'user_id' => $client->id,
        'vehicle_id' => $vehicle->id,
        'status' => 'scheduled',
        'appointment_at' => now()->addDay(),
    ]);

    $otherClient = User::factory()->client()->create();
    $otherVehicle = Vehicle::factory()->create(['user_id' => $otherClient->id]);
    Appointment::factory()->create([
        'user_id' => $otherClient->id,
        'vehicle_id' => $otherVehicle->id,
        'status' => 'scheduled',
        'appointment_at' => now()->addDay(),
    ]);

    $this->actingAs($client)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(
            fn ($page) => $page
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
