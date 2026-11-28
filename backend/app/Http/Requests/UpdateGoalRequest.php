<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateGoalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'target_amount' => ['required', 'numeric', 'min:1', 'max:9999999999999'],
            // Saat edit, deadline lama yang sudah lewat tetap boleh disimpan
            'deadline' => ['nullable', 'date'],
        ];
    }
}