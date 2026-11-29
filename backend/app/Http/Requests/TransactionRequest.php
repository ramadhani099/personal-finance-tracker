<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

// Dipakai untuk store DAN update karena aturannya sama persis
class TransactionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'category_id' => [
                'required', 'integer',
                // Kategori harus milik user ini DAN jenisnya sama dengan jenis transaksi
                Rule::exists('categories', 'id')
                    ->where('user_id', $this->user()->id)
                    ->where('type', $this->input('type')),
            ],
            'title'       => ['required', 'string', 'max:255'],
            'amount'      => ['required', 'numeric', 'gt:0', 'max:9999999999999'],
            'type'        => ['required', Rule::in(['income', 'expense'])],
            'date'        => ['required', 'date'],
            'description' => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'category_id.exists' => 'Kategori tidak valid atau jenisnya tidak sama dengan jenis transaksi',
        ];
    }
}