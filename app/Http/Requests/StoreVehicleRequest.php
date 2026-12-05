<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreVehicleRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        if ($this->has('vehicle_vin') && ! $this->has('vin')) {
            $this->merge(['vin' => $this->input('vehicle_vin')]);
        }
        if ($this->has('vehicle_model') && ! $this->has('model')) {
            $this->merge(['model' => $this->input('vehicle_model')]);
        }

        $this->merge([
            'vin' => is_string($this->input('vin')) ? strtoupper(trim($this->input('vin'))) : $this->input('vin'),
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
            'vin' => ['required', 'string', 'size:17', Rule::unique('vehicles', 'vin')],
            'model' => ['required', 'string', 'max:255'],
            'license_plate' => ['required', 'string', 'max:20', Rule::unique('vehicles', 'license_plate')],
        ];
    }

    public function messages(): array
    {
        return [
            'vin.size' => 'The VIN must contain exactly 17 characters.',
            'vin.unique' => 'A vehicle with this VIN already exists.',
            'license_plate.unique' => 'A vehicle with this license plate already exists.',
        ];
    }
}
