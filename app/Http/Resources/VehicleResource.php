<?php

namespace App\Http\Resources;

use App\Models\Appointment;
use App\Models\Part;
use App\Models\RepairOrder;
use App\Models\Service;
use App\Models\Vehicle;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class VehicleResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        /** @var Vehicle $vehicle */
        $vehicle = $this->resource;

        return [
            'id' => $vehicle->id,
            'brand' => $vehicle->brand,
            'model' => $vehicle->model,
            'year' => $vehicle->year,
            'license_plate' => $vehicle->license_plate,
            'vin' => $vehicle->vin,
            'mileage' => $vehicle->mileage,
            'owner' => $this->whenLoaded(
                'user',
                fn () => $vehicle->user ? [
                    'id' => $vehicle->user->id,
                    'name' => $vehicle->user->name,
                ] : null
            ),
            'appointments' => $this->whenLoaded(
                'appointments',
                fn () => $vehicle->appointments
                    ->map(fn (Appointment $appointment): array => [
                        'id' => $appointment->id,
                        'appointment_at' => $appointment->appointment_at,
                        'status' => $appointment->status,
                        'notes' => $appointment->notes,
                        'services' => $appointment->services
                            ->map(fn (Service $service): array => [
                                'id' => $service->id,
                                'name' => $service->name,
                            ])
                            ->values(),
                    ])
                    ->values()
            ),
            'repair_orders' => $this->whenLoaded(
                'appointments',
                fn () => $vehicle->appointments
                    ->map(function (Appointment $appointment): ?array {
                        $repairOrder = $appointment->getRelation('repairOrder');

                        if (! $repairOrder instanceof RepairOrder) {
                            return null;
                        }

                        return [
                            'id' => $repairOrder->id,
                            'appointment_id' => $repairOrder->appointment_id,
                            'appointment_at' => $appointment->appointment_at,
                            'status' => $repairOrder->status,
                            'diagnosis' => $repairOrder->diagnosis,
                            'repair_notes' => $repairOrder->repair_notes,
                            'start_date' => $repairOrder->start_date,
                            'completion_date' => $repairOrder->completion_date,
                            'mechanic' => $repairOrder->mechanic ? [
                                'id' => $repairOrder->mechanic->id,
                                'name' => $repairOrder->mechanic->name,
                            ] : null,
                            'services' => $repairOrder->services
                                ->map(fn (Service $service): array => [
                                    'id' => $service->id,
                                    'name' => $service->name,
                                ])
                                ->values(),
                            'parts' => $repairOrder->parts
                                ->map(fn (Part $part): array => [
                                    'id' => $part->id,
                                    'name' => $part->name,
                                    'sku' => $part->sku,
                                    'quantity' => (int) $part->pivot->quantity,
                                ])
                                ->values(),
                        ];
                    })
                    ->filter()
                    ->values()
            ),
            'can' => [
                'view' => $request->user()->can('view', $this->resource),
                'update' => $request->user()->can('update', $this->resource),
                'delete' => $request->user()->can('delete', $this->resource),
            ],
        ];
    }
}
