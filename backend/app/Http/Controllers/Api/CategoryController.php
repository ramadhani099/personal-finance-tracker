<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CategoryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $categories = $request->user()
            ->categories()
            ->orderBy('type')
            ->orderBy('name')
            ->get();

        return response()->json(['data' => $categories]);
    }

    public function store(Request $request): JsonResponse
    {
    $user = $request->user();

    $data = $request->validate([
        'type' => ['required', Rule::in(['income', 'expense'])],
        'name' => [
            'required', 'string', 'max:100',
            Rule::unique('categories')->where(
                fn ($query) => $query
                    ->where('user_id', $user->id)
                    ->where('type', $request->input('type'))
            ),
        ],
    ]);

    $category = $user->categories()->create($data);

    return response()->json([
        'message' => 'Kategori berhasil dibuat',
        'data'    => $category,
    ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
    $user = $request->user();
    $category = $user->categories()->findOrFail($id);

    $data = $request->validate([
        'name' => [
            'required', 'string', 'max:100',
            Rule::unique('categories')
                ->where(
                    fn ($query) => $query
                        ->where('user_id', $user->id)
                        ->where('type', $category->type)
                )
                ->ignore($category->id),
        ],
    ]);

    $category->update($data);

    return response()->json([
        'message' => 'Kategori berhasil diubah',
        'data'    => $category,
    ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
    $category = $request->user()->categories()->findOrFail($id);

    if ($category->transactions()->exists()) {
        return response()->json([
            'message' => 'Kategori masih dipakai transaksi, pindahkan transaksinya dulu',
        ], 409);
    }

    $category->delete();

    return response()->json(['message' => 'Kategori berhasil dihapus']);
    }

}
