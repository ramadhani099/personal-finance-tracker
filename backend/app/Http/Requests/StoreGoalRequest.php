<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreGoalRequest extends FormRequest
{
    // Route sudah dilindungi auth:sanctum, jadi semua user login boleh membuat goal
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'target_amount' => ['required', 'numeric', 'min:1', 'max:9999999999999'],
            // Goal baru tidak boleh berdeadline di masa lalu
            'deadline' => ['nullable', 'date', 'after_or_equal:today'],
        ];
    }
}