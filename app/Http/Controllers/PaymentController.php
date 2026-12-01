<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Models\RepairOrder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Response;

class PaymentController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Payment::class);

        $search = trim((string) $request->query('search', ''));
        $payments = Payment::query()
            ->with([
                'repairOrder.appointment.vehicle',
                'repairOrder.appointment.user',
                'repairOrder.mechanic',
            ])
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $like = "%{$search}%";

                    $query->whereHas(
                        'repairOrder.appointment.vehicle',
                        function ($query) use ($like) {
                            $query->where('brand', 'like', $like)
                                ->orWhere('model', 'like', $like)
                                ->orWhere('license_plate', 'like', $like)
                                ->orWhere('vin', 'like', $like);
                        }
                    )->orWhereHas(
                        'repairOrder.appointment.user',
                        fn ($query) => $query->where('name', 'like', $like)
                    );

                    if (ctype_digit($search)) {
                        $query->orWhereHas(
                            'repairOrder',
                            fn ($query) => $query->whereKey((int) $search)
                        );
                    }
                });
            })
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return inertia('payments/index', [
            'payments' => $payments,
            'filters' => ['search' => $search],
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(RepairOrder $repairOrder): RedirectResponse
    {
        Gate::authorize('pay', $repairOrder);

        DB::transaction(function () use ($repairOrder): void {
            $repairOrder = RepairOrder::query()
                ->whereKey($repairOrder->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($repairOrder->status !== 'pending') {
                throw ValidationException::withMessages([
                    'payment' => __('payment.repair_not_pending'),
                ]);
            }

            $repairOrder->load(['services', 'parts']);

            $totalCents = (int) round($repairOrder->total_cost * 100);

            $paidCents = (int) round(
                $repairOrder->payments()
                    ->where('status', 'completed')
                    ->sum('amount') * 100
            );

            $remainingCents = $totalCents - $paidCents;

            if ($remainingCents <= 0) {
                throw ValidationException::withMessages([
                    'payment' => __('payment.already_paid'),
                ]);
            }

            $repairOrder->payments()->create([
                'amount' => number_format($remainingCents / 100, 2, '.', ''),
                'method' => 'demo',
                'status' => 'completed',
            ]);

            $repairOrder->update([
                'status' => 'completed',
                'completion_date' => now(),
            ]);
        });

        return back()->with(
            'success',
            __('flash.payment_created')
        );
    }
}
