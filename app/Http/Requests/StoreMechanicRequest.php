<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMechanicRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        $name = $this->input('name');

        if (is_string($name)) {
            $this->merge(['name' => trim(strip_tags($name))]);
        }
    }

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255', 'regex:/^[\p{L}\p{M} .\'-]+$/u'],
            'phone' => ['required', 'string', 'max:20', 'regex:/^(?=(?:[^0-9]*[0-9]){1,11}[^0-9]*\z)[0-9+\s().-]+$/D'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.regex' => 'The name may contain letters, spaces, apostrophes, hyphens, and periods only.',
            'phone.regex' => 'The phone number may contain up to 11 digits.',
        ];
    }
}
