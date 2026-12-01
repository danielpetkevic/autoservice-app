<?php

namespace App\Services\Dashboard;

use App\Models\Appointment;
use App\Models\RepairOrder;
use App\Models\User;
use App\Models\Vehicle;

class ClientDashboardService
{
    /**
     * @return array<string, mixed>
     */
    public function getData(User $user): array
    {
        $vehicles = Vehicle::query()
            ->where('user_id', $user->id);

        $appointments = Appointment::query()
            ->where('user_id', $user->id);

        $repairs = RepairOrder::query()
            ->whereHas(
                'appointment',
                fn ($query) => $query->where('user_id', $user->id)
            );

        $vehiclesCount = (clone $vehicles)->count();

        $upcomingCount = (clone $appointments)
            ->where('status', 'scheduled')
            ->where('appointment_at', '>=', now())
            ->count();

        $activeRepairsCount = (clone $repairs)
            ->where('status', 'in_progress')
            ->count();

        $pendingOrders = (clone $repairs)
            ->with([
                'appointment.vehicle',
                'services',
                'parts',
                'payments',
            ])
            ->where('status', 'pending')
            ->get();

        $remainingAmount = function (RepairOrder $order): float {
            $totalCents = (int) round(
                (float) $order->total_cost * 100
            );

            $paidCents = (int) round(
                (float) $order->payments
                    ->where('status', 'completed')
                    ->sum('amount') * 100
            );

            return max(0, $totalCents - $paidCents) / 100;
        };

        $pendingPaymentAmount = $pendingOrders->sum(
            $remainingAmount
        );

        $upcomingAppointments = (clone $appointments)
            ->with('vehicle')
            ->where('status', 'scheduled')
            ->where('appointment_at', '>=', now())
            ->orderBy('appointment_at')
            ->limit(5)
            ->get()
            ->map(fn ($appointment) => [
                'id' => $appointment->id,
                'appointment_at' => $appointment->appointment_at,
                'status' => $appointment->status,
                'vehicle' => [
                    'brand' => $appointment->vehicle->brand,
                    'model' => $appointment->vehicle->model,
                    'license_plate' => $appointment->vehicle->license_plate,
                ],
            ]);

        $activeRepairs = (clone $repairs)
            ->with(['appointment.vehicle', 'mechanic'])
            ->where('status', 'in_progress')
            ->latest('start_date')
            ->limit(5)
            ->get()
            ->map(fn ($order) => [
                'id' => $order->id,
                'status' => $order->status,
                'start_date' => $order->start_date,
                'vehicle' => [
                    'brand' => $order->appointment->vehicle->brand,
                    'model' => $order->appointment->vehicle->model,
                    'license_plate' => $order->appointment->vehicle->license_plate,
                ],
                'mechanic' => $order->mechanic?->name,
            ]);

        $pendingPayments = $pendingOrders
            ->sortBy('created_at')
            ->take(5)
            ->map(fn (RepairOrder $order) => [
                'id' => $order->id,
                'vehicle' => [
                    'brand' => $order->appointment->vehicle->brand,
                    'model' => $order->appointment->vehicle->model,
                    'license_plate' => $order->appointment->vehicle->license_plate,
                ],
                'total_cost' => (float) $order->total_cost,
                'remaining_amount' => $remainingAmount($order),
            ])
            ->values();

        $myVehicles = (clone $vehicles)
            ->latest()
            ->limit(5)
            ->get()
            ->map(fn ($vehicle) => [
                'id' => $vehicle->id,
                'brand' => $vehicle->brand,
                'model' => $vehicle->model,
                'year' => $vehicle->year,
                'license_plate' => $vehicle->license_plate,
                'mileage' => $vehicle->mileage,
            ]);

        return [
            'stats' => [
                'vehicles_count' => $vehiclesCount,
                'upcoming_appointments' => $upcomingCount,
                'active_repairs' => $activeRepairsCount,
                'pending_payments' => (float) $pendingPaymentAmount,
                'pending_count' => $pendingOrders->count(),
            ],
            'upcomingAppointments' => $upcomingAppointments,
            'activeRepairs' => $activeRepairs,
            'pendingPayments' => $pendingPayments,
            'myVehicles' => $myVehicles,
            'name' => $user->name,
        ];
    }
}
