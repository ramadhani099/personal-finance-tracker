<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class TransactionController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();

        $data = $request->validate([
            'category_id' => [
                'required', 'integer',
                Rule::exists('categories', 'id')->where('user_id', $user->id),
            ],
            'title'       => ['required', 'string', 'max:255'],
            'amount'      => ['required', 'numeric', 'gt:0', 'max:9999999999999'],
            'type'        => ['required', Rule::in(['income', 'expense'])],
            'date'        => ['required', 'date'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        $category = $user->categories()->findOrFail($data['category_id']);

        if ($category->type !== $data['type']) {
            return response()->json([
                'message' => 'Jenis transaksi harus sama dengan jenis kategori',
                'errors'  => ['type' => ['Jenis transaksi harus sama dengan jenis kategori']],
            ], 422);
        }

        $transaction = $user->transactions()->create($data);
        $transaction->load('category');

        return response()->json([
            'message' => 'Transaksi berhasil dibuat',
            'data'    => $transaction,
        ], 201);
    }
    public function index(Request $request)
    {
        $filters = $request->validate([
            'type'        => ['nullable', Rule::in(['income', 'expense'])],
            'category_id' => ['nullable', 'integer'],
            'search'      => ['nullable', 'string', 'max:100'],
            'from'        => ['nullable', 'date'],
            'to'          => ['nullable', 'date', 'after_or_equal:from'],
        ]);

        $transactions = $request->user()->transactions()
            ->with('category')
            ->when($filters['type'] ?? null, fn ($q, $type) => $q->where('type', $type))
            ->when($filters['category_id'] ?? null, fn ($q, $id) => $q->where('category_id', $id))
            ->when($filters['search'] ?? null, fn ($q, $s) => $q->where('title', 'like', "%{$s}%"))
            ->when($filters['from'] ?? null, fn ($q, $d) => $q->whereDate('date', '>=', $d))
            ->when($filters['to'] ?? null, fn ($q, $d) => $q->whereDate('date', '<=', $d))
            ->orderByDesc('date')
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString();

        return response()->json($transactions);
    }
    
        public function export(Request $request)
    {
        $filters = $request->validate([
            'from' => ['nullable', 'date'],
            'to'   => ['nullable', 'date', 'after_or_equal:from'],
        ]);

        $query = $request->user()->transactions()
            ->with('category')
            ->when($filters['from'] ?? null, fn ($q, $d) => $q->whereDate('date', '>=', $d))
            ->when($filters['to'] ?? null, fn ($q, $d) => $q->whereDate('date', '<=', $d))
            ->orderBy('date')
            ->orderBy('id');

        // Cegah rumus Excel: awali teks berbahaya dengan tanda '
        $safe = fn ($v) => preg_match('/^[=+\-@]/', (string) $v) ? "'" . $v : $v;

        return response()->streamDownload(function () use ($query, $safe) {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['Tanggal', 'Judul', 'Kategori', 'Jenis', 'Nominal', 'Deskripsi']);

            $query->chunk(200, function ($rows) use ($out, $safe) {
                foreach ($rows as $t) {
                    fputcsv($out, [
                        $t->date->format('Y-m-d'),
                        $safe($t->title),
                        $safe($t->category->name),
                        $t->type,
                        $t->amount,
                        $safe($t->description),
                    ]);
                }
            });

            fclose($out);
        }, 'transaksi.csv', ['Content-Type' => 'text/csv']);
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $transaction = $request->user()
            ->transactions()
            ->with('category')
            ->findOrFail($id);
        
        return response()->json(['data' => $transaction]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $transaction = $request->user()->transactions()->findOrFail($id);

        $transaction->delete();

        return response()->json(['message' => 'Transaksi berhasil dihapus']);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $transaction = $user->transactions()->findOrFail($id);

        $data = $request->validate([
            'category_id' => [
                'required', 'integer',
                Rule::exists('categories', 'id')->where('user_id', $user->id),
            ],
            'title'        =>['required', 'string', 'max:255'],
            'amount'       =>['required', 'numeric', 'gt:0', 'max:9999999999999'],
            'type'         =>['required', Rule::in(['income', 'expense'])],
            'date'         =>['required', 'date'],
            'description'  =>['nullable', 'string', 'max:1000'],
        ]);

        $category = $user->categories()->findOrFail($data['category_id']);

        if ($category->type !== $data['type']) {
            return response()->json([
                'message' => 'Jenis transaksi harus sama dengan jenis kategori',
                'errors'  => ['type' => ['Jenis transaksi harus sama dengan jenis kategori']],
            ], 422);
        }

        $transaction->update($data);
        $transaction->load('category');

        return response()->json([
            'message' => 'Transaksi berhasil diubah',
            'data'    => $transaction,
        ]);
    }
}   
