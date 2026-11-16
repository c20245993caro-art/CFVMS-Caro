<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateMaintenanceLogRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'service_date' => 'sometimes|required|date',
            'parts_cost'   => 'sometimes|required|numeric|min:0',
            'labor_cost'   => 'sometimes|required|numeric|min:0',
            'is_completed' => 'sometimes|boolean',
        ];
    }
}
