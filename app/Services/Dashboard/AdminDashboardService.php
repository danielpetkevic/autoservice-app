<?php

namespace App\Services\Dashboard;

use App\Models\Appointment;
use App\Models\Part;
use App\Models\Payment;
use App\Models\RepairOrder;
use Illuminate\Support\Facades\DB;
use LogicException;

class AdminDashboardService
{
    /**
     * @return array<string, mixed>
     */
    public function getData(): array
    {
        $appointmentsToday = Appointment::query()
            ->whereDate('appointment_at', today())
            ->count();

        $activeRepairs = RepairOrder::query()
            ->where('status', 'in_progress')
            ->count();

        $monthlyRevenue = Payment::query()
            ->where('status', 'completed')
            ->whereBetween('created_at', [
                now()->startOfMonth(),
                now()->endOfMonth(),
            ])
            ->sum('amount');

        $pendingOrders = RepairOrder::query()
            ->with([
                'appointment.vehicle',
                'services',
                'parts',
                'payments',
            ])
            ->where('status', 'pending')
            ->get();

        $pendingPaymentAmount = $pendingOrders->sum(
            function (RepairOrder $order): float {
                $paid = $order->payments
                    ->where('status', 'completed')
                    ->sum('amount');

                return max(
                    0,
                    (float) $order->total_cost - (float) $paid
                );
            }
        );

        $upcomingAppointments = Appointment::query()
            ->with(['vehicle', 'user'])
            ->where('status', 'scheduled')
            ->where('appointment_at', '>=', now())
            ->orderBy('appointment_at')
            ->limit(5)
            ->get()
            ->map(fn ($appointment) => [
                'id' => $appointment->id,
                'appointment_at' => $appointment->appointment_at,
                'vehicle' => [
                    'brand' => $appointment->vehicle->brand,
                    'model' => $appointment->vehicle->model,
                    'license_plate' => $appointment->vehicle->license_plate,
                ],
                'client' => $appointment->user->name,
            ]);

        $lowStockParts = Part::query()
            ->where('stock_quantity', '<=', 5)
            ->orderBy('stock_quantity')
            ->limit(5)
            ->get()
            ->map(fn ($part) => [
                'id' => $part->id,
                'name' => $part->name,
                'sku' => $part->sku,
                'stock_quantity' => $part->stock_quantity,
            ]);

        $pendingRepairs = $pendingOrders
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
            ])
            ->values();

        return [
            'stats' => [
                'appointments_today' => $appointmentsToday,
                'active_repairs' => $activeRepairs,
                'monthly_revenue' => (float) $monthlyRevenue,
                'pending_payments' => (float) $pendingPaymentAmount,
                'pending_count' => $pendingOrders->count(),
            ],
            'revenueChart' => $this->getRevenueChart(),
            'upcomingAppointments' => $upcomingAppointments,
            'pendingRepairs' => $pendingRepairs,
            'lowStockParts' => $lowStockParts,
        ];
    }

    /**
     * @return list<array{month: string, revenue: float}>
     */
    private function getRevenueChart(): array
    {
        $start = now()->startOfMonth()->subMonths(5);
        $monthExpression = match (DB::connection()->getDriverName()) {
            'sqlite' => "strftime('%Y-%m', created_at)",
            'mysql', 'mariadb' => "DATE_FORMAT(created_at, '%Y-%m')",
            'pgsql' => "to_char(created_at, 'YYYY-MM')",
            'sqlsrv' => "FORMAT(created_at, 'yyyy-MM')",
            default => throw new LogicException('Unsupported database driver.'),
        };

        $revenue = Payment::query()
            ->where('status', 'completed')
            ->where('created_at', '>=', $start)
            ->selectRaw("$monthExpression AS month")
            ->selectRaw('SUM(amount) AS total')
            ->groupByRaw($monthExpression)
            ->orderBy('month')
            ->pluck('total', 'month');

        $months = [];

        for ($i = 0; $i < 6; $i++) {
            $month = $start->copy()->addMonths($i)->format('Y-m');

            $months[] = [
                'month' => $month,
                'revenue' => (float) ($revenue->get($month) ?? 0),
            ];
        }

        return $months;
    }
}
