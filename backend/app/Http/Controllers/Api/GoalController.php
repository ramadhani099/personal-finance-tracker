<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class GoalController extends Controller
{
    public function index(Request $request)
    {
        $goals = $request->user()->goals()->latest()->get();

        return response()->json(['data' => $goals]);
    }

    public function show(Request $request, int $id)
    {
        $goal = $request->user()->goals()->findOrFail($id);

        return response()->json(['data' => $goal]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'target_amount' => ['required', 'numeric', 'min:1', 'max:9999999999999'],
            'deadline' => ['nullable', 'date', 'after_or_equal:today'],
        ]);

        $goal = $request->user()->goals()->create($validated);

        return response()->json([
            'message' => 'Goal berhasil dibuat',
            'data' => $goal->refresh(),
        ], 201);
    }

    public function update(Request $request, int $id)
    {
        $goal = $request->user()->goals()->findOrFail($id);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'target_amount' => ['required', 'numeric', 'min:1', 'max:9999999999999'],
            'deadline' => ['nullable', 'date'],
        ]);

        $goal->update($validated);

        return response()->json([
            'message' => 'Goal berhasil diperbarui',
            'data' => $goal,
        ]);
    }

    public function destroy(Request $request, int $id)
    {
        $goal = $request->user()->goals()->findOrFail($id);
        $goal->delete();

        return response()->json(['message' => 'Goal berhasil dihapus']);
    }

    public function deposit(Request $request, int $id)
    {
        $goal = $request->user()->goals()->findOrFail($id);

        $validated = $request->validate([
            'amount' => ['required', 'numeric', 'min:1', 'max:9999999999999'],
        ]);

        // Dua operasi ini harus berhasil bersama atau batal bersama
        $deposit = DB::transaction(function () use ($goal, $validated) {
            $goal->increment('saved_amount', $validated['amount']);

            return $goal->deposits()->create(['amount' => $validated['amount']]);
        });

        return response()->json([
            'message' => 'Tabungan berhasil ditambahkan',
            'data' => $goal->refresh(),
            'deposit' => $deposit,
        ]);
    }

    public function deposits(Request $request, int $id)
    {
        $goal = $request->user()->goals()->findOrFail($id);

        return response()->json([
            'data' => $goal->deposits()->orderByDesc('id')->get(),
        ]);
    }
}