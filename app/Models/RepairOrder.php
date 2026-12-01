<?php

namespace App\Models;

use Database\Factories\RepairOrderFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['appointment_id', 'mechanic_id', 'status', 'diagnosis', 'repair_notes', 'start_date', 'completion_date'])]
class RepairOrder extends Model
{
    /** @use HasFactory<RepairOrderFactory> */
    use HasFactory;

    /**
     * @return HasMany<Payment, $this>
     */
    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    /**
     * @return BelongsToMany<Service, $this>
     */
    public function services(): BelongsToMany
    {
        return $this->belongsToMany(Service::class, 'repair_services');
    }

    /**
     * @return BelongsToMany<Part, $this, RepairPart>
     */
    public function parts(): BelongsToMany
    {
        return $this->belongsToMany(
            Part::class,
            'repair_parts'
        )
            ->using(RepairPart::class)
            ->withPivot([
                'quantity',
            ])
            ->withTimestamps();
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function mechanic(): BelongsTo
    {
        return $this->belongsTo(User::class, 'mechanic_id');
    }

    /**
     * @return BelongsTo<Appointment, $this>
     */
    public function appointment(): BelongsTo
    {
        return $this->belongsTo(Appointment::class);
    }

    /**
     * @return Attribute<float, never>
     */
    protected function servicesCost(): Attribute
    {
        return Attribute::get(
            fn (): float => (float) $this->services->sum(
                fn (Service $service) => $service->price
            )
        );
    }

    /**
     * @return Attribute<float, never>
     */
    protected function partsCost(): Attribute
    {
        return Attribute::get(
            fn (): float => (float) $this->parts->sum(
                fn (Part $part) => $part->price * $part->pivot->quantity
            )
        );
    }

    /**
     * @return Attribute<float, never>
     */
    protected function totalCost(): Attribute
    {
        return Attribute::get(
            fn (): float => (float) (
                $this->services_cost + $this->parts_cost
            )
        );
    }
}
