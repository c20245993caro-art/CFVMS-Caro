<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMaintenanceLogRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $laborCost = $this->input('labor_cost');
        $parts = $this->input('parts');

        if (is_string($laborCost)) {
            $laborCost = trim($laborCost);
        }

        if (is_array($parts)) {
            foreach ($parts as $index => $part) {
                if (! is_array($part)) {
                    continue;
                }

                if (is_string($part['part_name'] ?? null)) {
                    $parts[$index]['part_name'] = trim(strip_tags($part['part_name']));
                }

                foreach (['quantity', 'cost'] as $field) {
                    if (is_string($part[$field] ?? null)) {
                        $parts[$index][$field] = trim($part[$field]);
                    }
                }
            }
        }

        $this->merge([
            'labor_cost' => $laborCost,
            'parts' => $parts,
        ]);
    }

    public function rules(): array
    {
        return [
            'vehicle_id' => 'required|exists:vehicles,id',
            'mechanic_id' => 'required|exists:mechanics,id',
            'service_type_id' => 'required|exists:service_types,id',
            'service_date' => 'required|date',
            'parts_cost' => 'nullable|numeric|min:0',
            'labor_cost' => ['required', 'numeric', 'decimal:0,2', 'min:0', 'max:999999.99'],
            'status' => 'nullable|in:in_progress,completed',
            'parts' => ['nullable', 'array', 'max:50'],
            'parts.*.part_name' => 'required|string|max:255',
            'parts.*.quantity' => ['required', 'integer', 'min:1', 'max:999999'],
            'parts.*.cost' => ['required', 'numeric', 'decimal:0,2', 'min:0', 'max:999999.99'],
            'parts_used' => 'nullable|array',
            'parts_used.*' => 'required|string|max:255',
        ];
    }
}
