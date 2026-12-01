<?php

namespace App\Http\Requests;

use App\Models\RepairOrder;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Database\Query\Builder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class StoreRepairOrderRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return Gate::allows('create', RepairOrder::class);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'appointment_id' => ['required', 'integer', Rule::exists('appointments', 'id')],
            'mechanic_id' => [
                'required',
                'integer',
                Rule::exists('users', 'id')->where(
                    fn (Builder $query) => $query->whereIn('id', User::role('mechanic')->select('users.id')->toBase())
                ),
            ],
            'diagnosis' => ['nullable', 'string', 'max:255'],
            'repair_notes' => ['nullable', 'string'],
            'start_date' => ['nullable', 'date'],
            'completion_date' => [
                'nullable',
                'date',
                Rule::when($this->filled('start_date'), 'after_or_equal:start_date'),
            ],
        ];
    }
}
