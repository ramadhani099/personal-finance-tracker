<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Http\Requests\StoreBudgetRequest;
use App\Http\Requests\UpdateBudgetRequest;

class BudgetController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $filters = $request->validate([
            'month' => ['nullable', 'integer', 'between:1,12'],
            'year'  => ['nullable', 'integer', 'between:2000,2100'],
        ]);

        $month = $filters['month'] ?? now()->month;
        $year  = $filters['year'] ?? now()->year;

        $budgets = $user->budgets()
            ->with('category')
            ->where('month', $month)
            ->where('year', $year)
            ->get();

        // Total pengeluaran per kategori di bulan itu, dalam SATU query.
        $spent = $user->transactions()
            ->where('type', 'expense')
            ->whereMonth('date', $month)
            ->whereYear('date', $year)
            ->selectRaw('category_id, SUM(amount) as total')
            ->groupBy('category_id')
            ->pluck('total', 'category_id');

        $data = $budgets->map(function ($budget) use ($spent) {
            $amount = (float) $budget->amount;
            $used   = (float) ($spent[$budget->category_id] ?? 0);

            return [
                'id'         => $budget->id,
                'category'   => $budget->category,
                'month'      => $budget->month,
                'year'       => $budget->year,
                'amount'     => $amount,
                'spent'      => $used,
                'remaining'  => $amount - $used,
                'percentage' => round($used / $amount * 100, 1),
            ];
        });

        return response()->json(['data' => $data]);
    }

    public function store(StoreBudgetRequest $request)
    {
        $user = $request->user();
        $data = $request->validated();

        // Konflik dengan data yang sudah ada => 409, bukan 422
        $already = $user->budgets()
            ->where('category_id', $data['category_id'])
            ->where('month', $data['month'])
            ->where('year', $data['year'])
            ->exists();

        if ($already) {
            return response()->json([
                'message' => 'Budget kategori ini untuk bulan tersebut sudah ada',
            ], 409);
        }

        $budget = $user->budgets()->create($data);
        $budget->load('category');

        return response()->json([
            'message' => 'Budget berhasil dibuat',
            'data'    => $budget,
        ], 201);
    }

    public function update(UpdateBudgetRequest $request, $id)
    {
        $budget = $request->user()->budgets()->findOrFail($id);

        $budget->update($request->validated());
        $budget->load('category');

        return response()->json([
            'message' => 'Budget berhasil diubah',
            'data'    => $budget,
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $request->user()->budgets()->findOrFail($id)->delete();

        return response()->json(['message' => 'Budget berhasil dihapus']);
    }
}