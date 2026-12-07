<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Database\Query\Builder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateRepairOrderRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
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
            'status' => ['required', 'string', Rule::in(['in_progress', 'completed', 'cancelled', 'pending'])],
            'diagnosis' => ['nullable', 'string', 'max:255'],
            'repair_notes' => ['nullable', 'string'],
            'start_date' => ['nullable', 'date'],
            'completion_date' => [
                'nullable',
                'date',
                Rule::when($this->filled('start_date'), 'after_or_equal:start_date'),
            ],
            'services' => [
                'sometimes',
                'array',
            ],

            'services.*' => [
                'required',
                'integer',
                'distinct',
                Rule::exists('services', 'id'),
            ],

            'parts' => [
                'sometimes',
                'array',
            ],
            'parts.*' => [
                'required',
                'array:part_id,quantity',
            ],
            'parts.*.part_id' => [
                'required',
                'integer',
                Rule::exists('parts', 'id'),
            ],
            'parts.*.quantity' => [
                'required',
                'integer',
                'min:1',
            ],
        ];
    }
}
