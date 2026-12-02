<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class AnalyticsController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $filters = $request->validate([
            'month' => ['nullable', 'integer', 'between:1,12'],
            'year'  => ['nullable', 'integer', 'between:2000,2100'],
        ]);

        $month = (int) ($filters['month'] ?? now()->month);
        $year  = (int) ($filters['year'] ?? now()->year);

        // 1. Pengeluaran per kategori (untuk pie chart)
        $byCategory = $user->transactions()
            ->join('categories', 'categories.id', '=', 'transactions.category_id')
            ->where('transactions.type', 'expense')
            ->whereMonth('transactions.date', $month)
            ->whereYear('transactions.date', $year)
            ->selectRaw('categories.id as category_id, categories.name as category, SUM(transactions.amount) as total')
            ->groupBy('categories.id', 'categories.name')
            ->orderByDesc('total')
            ->get()
            ->map(fn ($row) => [
                'category_id' => $row->category_id,
                'category'    => $row->category,
                'total'       => (float) $row->total,
            ]);

        // 2. Tren 12 bulan (untuk bar/line chart)
        $rows = $user->transactions()
            ->whereYear('date', $year)
            ->selectRaw('EXTRACT(MONTH FROM date) as month, type, SUM(amount) as total')
            ->groupBy('month', 'type')
            ->get();

        $trend = [];
        for ($m = 1; $m <= 12; $m++) {
            $trend[] = ['month' => $m, 'income' => 0.0, 'expense' => 0.0];
        }
        foreach ($rows as $row) {
                    $trend[(int) $row->month - 1][$row->type] = (float) $row->total;
        }

        return response()->json([
            'data' => [
                'month'               => $month,
                'year'                => $year,
                'expense_by_category' => $byCategory,
                'monthly_trend'       => $trend,
            ],
        ]);
    }
}