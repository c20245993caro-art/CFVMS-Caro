<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMaintenanceLogRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'vehicle_id' => 'required|exists:vehicles,id',
            'mechanic_id' => 'required|exists:mechanics,id',
            'service_type_id' => 'required|exists:service_types,id',
            'service_date' => 'required|date',
            'parts_cost' => 'nullable|numeric|min:0',
            'labor_cost' => 'required|numeric|min:0',
            'status' => 'nullable|in:in_progress,completed',
            'parts' => 'nullable|array',
            'parts.*.part_name' => 'required|string|max:255',
            'parts_used' => 'nullable|array',
            'parts_used.*' => 'required|string|max:255',
        ];
    }
}