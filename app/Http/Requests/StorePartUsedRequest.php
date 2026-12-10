<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StorePartUsedRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $partName = $this->input('part_name');

        if (is_string($partName)) {
            $this->merge([
                'part_name' => trim(strip_tags($partName)),
            ]);
        }
    }

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'maintenance_log_id' => ['required', 'integer', 'exists:maintenance_logs,id'],
            'part_name' => ['required', 'string', 'max:255'],
            'quantity' => ['required', 'integer', 'min:1', 'max:999999'],
            'cost' => ['required', 'numeric', 'decimal:0,2', 'min:0', 'max:999999.99'],
        ];
    }
}
