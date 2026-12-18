<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/** Modificación de una solicitud por el cliente: todos los campos son opcionales. */
class SesionUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'fecha_solicitada' => ['sometimes', 'date', 'after:today'],
            'lugar' => ['nullable', 'string', 'max:150'],
            'observaciones' => ['nullable', 'string', 'max:2000'],
            'servicios' => ['sometimes', 'array', 'min:1'],
            'servicios.*' => ['integer', 'distinct'],
        ];
    }
}
