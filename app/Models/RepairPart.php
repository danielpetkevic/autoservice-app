<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Relations\Pivot;

/**
 * @property int $quantity
 */
#[Table(incrementing: true)]
class RepairPart extends Pivot
{
    protected $table = 'repair_parts';

    protected $casts = [
        'quantity' => 'integer',
    ];
}
