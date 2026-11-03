<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateVehicleRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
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
        $vehicle = $this->route('vehicle');

        return [
            'vin' => ['required', 'string', 'size:17', Rule::unique('vehicles', 'vin')->ignore($vehicle)],
            'model' => 'required|string|max:255',
            'license_plate' => ['required', 'string', 'max:20', Rule::unique('vehicles', 'license_plate')->ignore($vehicle)],
        ];
    }
}
