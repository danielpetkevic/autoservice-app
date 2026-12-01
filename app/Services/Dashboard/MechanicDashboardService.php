<?php

namespace App\Services\Dashboard;

use App\Models\RepairOrder;
use App\Models\User;

class MechanicDashboardService
{
    /**
     * @return array<string, mixed>
     */
    public function getData(User $user): array
    {
        $repairs = RepairOrder::query()
            ->where('mechanic_id', $user->id);

        $assignedRepairs = (clone $repairs)->count();

        $activeRepairs = (clone $repairs)
            ->where('status', 'in_progress')
            ->count();

        $pendingRepairs = (clone $repairs)
            ->where('status', 'pending')
            ->count();

        $completedRepairs = (clone $repairs)
            ->where('status', 'completed')
            ->count();

        $currentRepairs = (clone $repairs)
            ->with([
                'appointment.vehicle',
                'appointment.user',
                'services',
                'parts',
            ])
            ->where('status', 'in_progress')
            ->orderBy('start_date')
            ->limit(5)
            ->get()
            ->map(fn ($order) => [
                'id' => $order->id,
                'status' => $order->status,
                'start_date' => $order->start_date,
                'diagnosis' => $order->diagnosis,
                'vehicle' => [
                    'brand' => $order->appointment->vehicle->brand,
                    'model' => $order->appointment->vehicle->model,
                    'license_plate' => $order->appointment->vehicle->license_plate,
                ],
                'client' => $order->appointment->user->name,
                'services_count' => $order->services->count(),
            ]);

        $recentRepairs = (clone $repairs)
            ->with(['appointment.vehicle'])
            ->latest('updated_at')
            ->limit(5)
            ->get()
            ->map(fn ($order) => [
                'id' => $order->id,
                'status' => $order->status,
                'updated_at' => $order->updated_at,
                'vehicle' => [
                    'brand' => $order->appointment->vehicle->brand,
                    'model' => $order->appointment->vehicle->model,
                    'license_plate' => $order->appointment->vehicle->license_plate,
                ],
            ]);

        return [
            'stats' => [
                'assigned_repairs' => $assignedRepairs,
                'active_repairs' => $activeRepairs,
                'pending_repairs' => $pendingRepairs,
                'completed_repairs' => $completedRepairs,
            ],
            'currentRepairs' => $currentRepairs,
            'recentRepairs' => $recentRepairs,
        ];
    }
}
