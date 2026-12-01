<?php

namespace App\Models;

use Database\Factories\PartFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/**
 * @property-read RepairPart $pivot
 */
#[Fillable([
    'name',
    'description',
    'sku',
    'price',
    'stock_quantity',
])]
class Part extends Model
{
    /** @use HasFactory<PartFactory> */
    use HasFactory;

    /**
     * @return BelongsToMany<Part, $this, RepairPart>
     */
    public function parts(): BelongsToMany
    {
        return $this->belongsToMany(Part::class, 'repair_parts')
            ->using(RepairPart::class)
            ->withPivot('quantity')
            ->withTimestamps();
    }
}
