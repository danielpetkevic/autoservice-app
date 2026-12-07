<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreRepairOrderRequest;
use App\Http\Requests\UpdateRepairOrderRequest;
use App\Models\Appointment;
use App\Models\Part;
use App\Models\RepairOrder;
use App\Models\Service;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Response;

class RepairOrderController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', RepairOrder::class);

        $user = $request->user();
        $search = trim((string) $request->query('search', ''));
        $status = $request->query('status', 'all');
        $repairOrders = RepairOrder::query()->with([
            'appointment.vehicle',
            'appointment.services',
            'services',
            'parts',
            'payments',
            'mechanic',
        ]);

        if ($user->hasRole('admin')) {
            $header = 'listings.repair_orders';
            $paragraph = 'listings.repair_orders_description';
        } elseif ($user->hasRole('mechanic')) {
            $header = 'listings.repair_orders_mechanic';
            $paragraph = 'listings.repair_orders_mechanic_description';
            $repairOrders = $repairOrders->where('mechanic_id', $user->id);
        } else {
            $header = 'listings.repair_orders_client';
            $paragraph = 'listings.repair_orders_client_description';
            $repairOrders->whereHas(
                'appointment',
                fn ($query) => $query->where('user_id', $user->id)
            );
        }

        $repairOrders->when($search !== '', function ($query) use ($search) {
            $query->where(function ($query) use ($search) {
                $query->where('diagnosis', 'like', "%{$search}%")
                    ->orWhereHas('appointment.vehicle', function ($query) use ($search) {
                        $query->where('brand', 'like', "%{$search}%")
                            ->orWhere('model', 'like', "%{$search}%")
                            ->orWhere('license_plate', 'like', "%{$search}%");
                    })
                    ->orWhereHas('mechanic', function ($query) use ($search) {
                        $query->where('name', 'like', "%{$search}%");
                    });
            });
        });

        $allowedStatuses = ['pending', 'in_progress', 'completed', 'cancelled'];

        if (is_string($status) && in_array($status, $allowedStatuses, true)) {
            $repairOrders->where('status', $status);
        }

        return inertia('repair_orders/index', [
            'repairOrders' => $repairOrders->paginate(12)->through(
                function (RepairOrder $repairOrder) {
                    $paidCents = (int) round(
                        $repairOrder->payments
                            ->where('status', 'completed')
                            ->sum('amount') * 100
                    );

                    $totalCents = (int) round($repairOrder->total_cost * 100);

                    return [
                        ...$repairOrder->append([
                            'services_cost',
                            'parts_cost',
                            'total_cost',
                        ])->toArray(),
                        'is_paid' => $totalCents > 0 && $paidCents >= $totalCents,
                        'can' => [
                            'update' => Gate::allows('update', $repairOrder),
                            'delete' => Gate::allows('delete', $repairOrder),
                            'cancel' => Gate::allows('cancel', $repairOrder),
                            'pay' => Gate::allows('pay', $repairOrder),
                        ],
                    ];
                }
            )->withQueryString(),
            'isAdmin' => $user->hasRole('admin'),
            'header' => $header,
            'paragraph' => $paragraph,
            'filters' => ['search' => $search, 'status' => $status],
            'can' => ['create' => Gate::allows('create', RepairOrder::class)],
        ]);

    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        Gate::authorize('create', RepairOrder::class);

        return inertia('repair_orders/create', [
            'appointments' => Appointment::query()
                ->doesntHave('repairOrder')
                ->with('vehicle:id,brand,model,license_plate')
                ->orderByDesc('appointment_at')
                ->get(['id', 'vehicle_id', 'appointment_at']),
            'mechanics' => User::role('mechanic')
                ->orderBy('name')
                ->get(['id', 'name']),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreRepairOrderRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        DB::transaction(function () use ($validated): void {
            $appointment = Appointment::query()->whereKey($validated['appointment_id'])
                ->lockForUpdate()
                ->firstOrFail();

            if ($appointment->repairOrder()->exists()) {
                throw ValidationException::withMessages([
                    'appointment_id' => __('validation.unique', ['attribute' => 'appointment']),
                ]);
            }

            $appointment->repairOrder()->create($validated);
        });

        return redirect()
            ->route('repair_orders.index')
            ->with('success', 'flash.repair_order_created');
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(RepairOrder $repairOrder): Response
    {
        Gate::authorize('update', $repairOrder);

        $services = Service::query()
            ->orderBy('name')
            ->get(['id', 'name']);

        $parts = Part::query()
            ->orderBy('name')
            ->get(['id', 'name', 'stock_quantity']);

        return inertia('repair_orders/edit', [
            'repairOrder' => $repairOrder->load(['appointment.vehicle', 'appointment.services', 'mechanic', 'services', 'parts']),
            'appointments' => Appointment::query()
                ->where(function ($query) use ($repairOrder) {
                    $query->doesntHave('repairOrder')
                        ->orWhereKey($repairOrder->appointment_id);
                })
                ->with('vehicle:id,brand,model,license_plate')
                ->orderByDesc('appointment_at')
                ->get(['id', 'vehicle_id', 'appointment_at']),
            'mechanics' => User::role('mechanic')
                ->orderBy('name')
                ->get(['id', 'name']),
            'services' => $services,
            'parts' => $parts,
            'canManage' => Gate::allows('manage', $repairOrder),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(
        UpdateRepairOrderRequest $request,
        RepairOrder $repairOrder
    ): RedirectResponse {
        Gate::authorize('update', $repairOrder);

        $validated = $request->validated();

        DB::transaction(function () use ($validated, $repairOrder): void {
            $repairOrder = RepairOrder::query()
                ->whereKey($repairOrder->id)
                ->lockForUpdate()
                ->firstOrFail();

            $appointment = Appointment::query()
                ->whereKey($validated['appointment_id'])
                ->lockForUpdate()
                ->firstOrFail();

            if (
                $appointment->repairOrder()
                    ->whereKeyNot($repairOrder->id)
                    ->exists()
            ) {
                throw ValidationException::withMessages([
                    'appointment_id' => __('validation.unique', [
                        'attribute' => 'appointment',
                    ]),
                ]);
            }

            if ($validated['status'] === 'completed') {
                throw ValidationException::withMessages([
                    'status' => __('validation.custom.repair_order_payment_required'),
                ]);
            }

            $oldParts = $repairOrder->parts()
                ->pluck('repair_parts.quantity', 'parts.id');

            /** @var list<array{part_id: int, quantity: int}> $submittedParts */
            $submittedParts = $validated['parts'] ?? [];

            $newParts = collect($submittedParts)->keyBy('part_id');

            $partIds = $oldParts->keys()
                ->merge($newParts->keys())
                ->unique()
                ->sort()
                ->values();

            $inventoryParts = Part::query()
                ->whereIn('id', $partIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            foreach ($partIds as $partId) {
                $part = $inventoryParts->get($partId);

                if (! $part) {
                    throw ValidationException::withMessages([
                        'parts' => __('validation.exists', [
                            'attribute' => 'parts',
                        ]),
                    ]);
                }

                $oldQuantity = (int) ($oldParts->get($partId) ?? 0);
                $newQuantity = (int) ($newParts->get($partId)['quantity'] ?? 0);
                $difference = $newQuantity - $oldQuantity;

                if ($difference > $part->stock_quantity) {
                    throw ValidationException::withMessages([
                        'parts' => __('validation.custom.insufficient_stock'),
                    ]);
                }

                $part->decrement('stock_quantity', $difference);
            }

            $repairOrder->update(
                Arr::except($validated, ['services', 'parts'])
            );

            $repairOrder->services()->sync(
                $validated['services']
            );

            $repairOrder->parts()->sync(
                $newParts->mapWithKeys(fn ($part) => [
                    $part['part_id'] => [
                        'quantity' => $part['quantity'],
                    ],
                ])->all()
            );
        });

        return redirect()
            ->route('repair_orders.index')
            ->with('success', __('flash.repair_order_updated'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(RepairOrder $repairOrder): RedirectResponse
    {
        Gate::authorize('delete', $repairOrder);

        $repairOrder->delete();

        return redirect()
            ->route('repair_orders.index')
            ->with('success', 'flash.repair_order_deleted');
    }
}
