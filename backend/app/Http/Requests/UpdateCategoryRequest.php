<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        // Request jalan sebelum controller, jadi kategorinya diambil di sini.
        // Milik user lain => 404, sama seperti di controller.
        $category = $this->user()->categories()->findOrFail($this->route('id'));

        return [
            'name' => [
                'required', 'string', 'max:100',
                Rule::unique('categories')
                    ->where(
                        fn ($query) => $query
                            ->where('user_id', $this->user()->id)
                            ->where('type', $category->type)
                    )
                    ->ignore($category->id),
            ],
        ];
    }
}