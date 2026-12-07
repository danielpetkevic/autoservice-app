<?php

namespace App\Policies;

use App\Models\RepairOrder;
use App\Models\User;

class RepairOrderPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return $user->can('repair_orders.view');
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->can('repair_orders.create');
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, RepairOrder $repairOrder): bool
    {
        if (! $user->can('repair_orders.update')) {
            return false;
        }
        if ($user->hasRole('admin')) {
            return true;
        }
        if ($user->hasRole('mechanic')) {
            return $repairOrder->mechanic_id === $user->id;
        }

        return false;
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, RepairOrder $repairOrder): bool
    {
        return $user->can('repair_orders.delete') && $repairOrder->status === 'cancelled' && $repairOrder->appointment->status === 'cancelled';
    }

    /**
     * Determine whether the user can pay for the model.
     */
    public function pay(User $user, RepairOrder $repairOrder): bool
    {
        return $user->can('repair_orders.pay') && $repairOrder->status === 'pending' && $repairOrder->appointment->status === 'completed' && $repairOrder->appointment->user_id === $user->id;
    }

    /**
     * Determine whether the user can manage the model.
     */
    public function manage(User $user, RepairOrder $repairOrder): bool
    {
        return $user->can('repair_orders.manage');
    }
}
