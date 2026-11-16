<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateVehicleRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $vehicleId = $this->route('vehicle');

        return [
            'vin' => ['required', 'string', 'max:17', Rule::unique('vehicles')->ignore($vehicleId)],
            'model' => 'required|string|max:255',
            'license_plate' => ['required', 'string', 'max:20', Rule::unique('vehicles')->ignore($vehicleId)],
        ];
    }
}