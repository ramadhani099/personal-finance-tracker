<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class DashboardController extends Controller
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

        // Total per jenis (income/expense) untuk bulan terpilih.
        $monthly = $user->transactions()
            ->whereMonth('date', $month)
            ->whereYear('date', $year)
            ->selectRaw('type, SUM(amount) as total')
            ->groupBy('type')
            ->pluck('total', 'type');

        $income  = (float) ($monthly['income'] ?? 0);
        $expense = (float) ($monthly['expense'] ?? 0);

        // Total sepanjang waktu untuk saldo keseluruhan.
        $overall = $user->transactions()
            ->selectRaw('type, SUM(amount) as total')
            ->groupBy('type')
            ->pluck('total', 'type');

        $totalBalance = (float) ($overall['income'] ?? 0) - (float) ($overall['expense'] ?? 0);

        $recent = $user->transactions()
            ->with('category')
            ->orderByDesc('date')
            ->orderByDesc('id')
            ->limit(5)
            ->get();

        return response()->json([
            'data' => [
                'month'   => $month,
                'year'    => $year,
                'summary' => [
                    'income'  => $income,
                    'expense' => $expense,
                    'balance' => $income - $expense,
                ],
                'total_balance'       => $totalBalance,
                'recent_transactions' => $recent,
            ],
        ]);
    }
}