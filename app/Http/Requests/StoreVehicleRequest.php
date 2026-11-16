<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreVehicleRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $this->merge([
            'vehicle_vin' => is_string($this->input('vehicle_vin')) ? strtoupper(trim($this->input('vehicle_vin'))) : $this->input('vehicle_vin'),
            'license_plate' => is_string($this->input('license_plate')) ? strtoupper(trim($this->input('license_plate'))) : $this->input('license_plate'),
        ]);
    }

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'vehicle_vin' => ['required', 'string', 'size:17', Rule::unique('vehicles', 'vehicle_vin')],
            'vehicle_model' => ['required', 'string', 'max:255'],
            'license_plate' => ['required', 'string', 'max:255', Rule::unique('vehicles', 'license_plate')],
        ];
    }

    public function messages(): array
    {
        return [
            'vehicle_vin.size' => 'The VIN must contain exactly 17 characters.',
            'vehicle_vin.unique' => 'A vehicle with this VIN already exists.',
            'license_plate.unique' => 'A vehicle with this license plate already exists.',
        ];
    }
}
