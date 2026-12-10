<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateMaintenanceLogRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $laborCost = $this->input('labor_cost');

        if (is_string($laborCost)) {
            $this->merge(['labor_cost' => trim($laborCost)]);
        }
    }

    public function rules(): array
    {
        return [
            'vehicle_id' => 'sometimes|required|exists:vehicles,id',
            'mechanic_id' => 'sometimes|required|exists:mechanics,id',
            'service_type_id' => 'sometimes|required|exists:service_types,id',
            'service_date' => 'sometimes|required|date',
            'parts_cost' => 'sometimes|required|numeric|min:0',
            'labor_cost' => ['sometimes', 'required', 'numeric', 'decimal:0,2', 'min:0', 'max:999999.99'],
            'status' => 'sometimes|required|in:in_progress,completed',
            'is_completed' => 'sometimes|boolean',
            'parts_used' => 'sometimes|array',
            'parts_used.*' => 'required|string|max:255',
        ];
    }
}
