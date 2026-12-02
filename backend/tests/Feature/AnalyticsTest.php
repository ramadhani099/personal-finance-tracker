<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AnalyticsTest extends TestCase
{
    use RefreshDatabase;

    public function test_analytics_returns_monthly_trend_and_category_breakdown(): void
    {
        $user = User::factory()->create();
        Category::createDefaultsFor($user);

        $income = $user->categories()->where('type', 'income')->firstOrFail();
        $expense = $user->categories()->where('type', 'expense')->firstOrFail();

        $user->transactions()->create([
            'category_id' => $income->id, 'title' => 'Gaji',
            'amount' => 5000000, 'type' => 'income', 'date' => '2026-03-01',
        ]);
        $user->transactions()->create([
            'category_id' => $expense->id, 'title' => 'Makan siang',
            'amount' => 30000, 'type' => 'expense', 'date' => '2026-03-05',
        ]);
        $user->transactions()->create([
            'category_id' => $expense->id, 'title' => 'Makan malam',
            'amount' => 20000, 'type' => 'expense', 'date' => '2026-03-10',
        ]);
        $user->transactions()->create([
            'category_id' => $expense->id, 'title' => 'Makan bulan April',
            'amount' => 70000, 'type' => 'expense', 'date' => '2026-04-02',
        ]);

        Sanctum::actingAs($user);

        $response = $this->getJson('/api/analytics?month=3&year=2026')->assertOk();

        $trend = $response->json('data.monthly_trend');

        // Indeks 2 = Maret, indeks 3 = April
        $this->assertEquals(5000000, $trend[2]['income']);
        $this->assertEquals(50000, $trend[2]['expense']);
        $this->assertEquals(70000, $trend[3]['expense']);

        // Pengeluaran per kategori hanya menghitung bulan yang diminta (Maret)
        $this->assertEquals(50000, $response->json('data.expense_by_category.0.total'));
    }
}