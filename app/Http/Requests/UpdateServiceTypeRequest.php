<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateServiceTypeRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $description = $this->input('description');
        $price = $this->input('price');

        $this->merge([
            'description' => is_string($description) ? trim(strip_tags($description)) : $description,
            'price' => is_string($price) ? trim($price) : $price,
        ]);
    }

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $serviceType = $this->route('service_type');

        return [
            'description' => [
                'required',
                'string',
                'max:255',
                Rule::unique('service_types', 'description')->ignore($serviceType),
            ],
            'price' => ['required', 'numeric', 'decimal:0,2', 'min:0', 'max:999999.99'],
        ];
    }
}
