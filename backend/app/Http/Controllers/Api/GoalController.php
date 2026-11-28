<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\DepositRequest;
use App\Http\Requests\StoreGoalRequest;
use App\Http\Requests\UpdateGoalRequest;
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

    public function store(StoreGoalRequest $request)
    {
        $goal = $request->user()->goals()->create($request->validated());

        return response()->json([
            'message' => 'Goal berhasil dibuat',
            'data' => $goal->refresh(),
        ], 201);
    }

    public function update(UpdateGoalRequest $request, int $id)
    {
        $goal = $request->user()->goals()->findOrFail($id);

        $goal->update($request->validated());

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

    public function deposit(DepositRequest $request, int $id)
    {
        $goal = $request->user()->goals()->findOrFail($id);
        $amount = $request->validated()['amount'];

        // Dua operasi ini harus berhasil bersama atau batal bersama
        $deposit = DB::transaction(function () use ($goal, $amount) {
            $goal->increment('saved_amount', $amount);

            return $goal->deposits()->create(['amount' => $amount]);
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