<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Goal;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DataIsolationTest extends TestCase
{
    use RefreshDatabase;

    private User $owner;
    private User $intruder;
    private Goal $goal;

    // Dijalankan sebelum SETIAP tes: siapkan dua user dan satu goal milik owner
    protected function setUp(): void
    {
        parent::setUp();

        $this->owner = User::factory()->create();
        $this->intruder = User::factory()->create();

        $this->goal = $this->owner->goals()->create([
            'name' => 'BMW 320i',
            'target_amount' => 1000000,
            'saved_amount' => 0,
        ]);
    }

    // Kontrol positif: pemilik BISA melihat datanya. Tanpa ini, tes lain
    // bisa lolos karena alasan yang salah (misalnya URL-nya keliru).
    public function test_owner_can_see_own_goal(): void
    {
        Sanctum::actingAs($this->owner);

        $this->getJson("/api/goals/{$this->goal->id}")
            ->assertOk()
            ->assertJsonPath('data.name', 'BMW 320i');
    }

    public function test_intruder_cannot_see_another_users_goal(): void
    {
        Sanctum::actingAs($this->intruder);

        $this->getJson("/api/goals/{$this->goal->id}")->assertNotFound();
    }

    public function test_goal_list_only_contains_own_goals(): void
    {
        Sanctum::actingAs($this->intruder);

        $this->getJson('/api/goals')
            ->assertOk()
            ->assertJsonCount(0, 'data');
    }

    public function test_intruder_cannot_update_another_users_goal(): void
    {
        Sanctum::actingAs($this->intruder);

        $this->putJson("/api/goals/{$this->goal->id}", [
            'name' => 'Dibajak',
            'target_amount' => 1,
        ])->assertNotFound();

        $this->assertDatabaseHas('goals', ['id' => $this->goal->id, 'name' => 'BMW 320i']);
    }

    public function test_intruder_cannot_delete_another_users_goal(): void
    {
        Sanctum::actingAs($this->intruder);

        $this->deleteJson("/api/goals/{$this->goal->id}")->assertNotFound();

        $this->assertDatabaseHas('goals', ['id' => $this->goal->id]);
    }

    public function test_intruder_cannot_deposit_to_another_users_goal(): void
    {
        Sanctum::actingAs($this->intruder);

        $this->postJson("/api/goals/{$this->goal->id}/deposit", [
            'amount' => 100000,
        ])->assertNotFound();

        $this->assertDatabaseCount('goal_deposits', 0);
    }

    public function test_intruder_cannot_read_another_users_deposit_history(): void
    {
        Sanctum::actingAs($this->intruder);

        $this->getJson("/api/goals/{$this->goal->id}/deposits")->assertNotFound();
    }

    public function test_cannot_use_another_users_category_for_a_transaction(): void
    {
        Category::createDefaultsFor($this->owner);
        $ownersCategory = $this->owner->categories()->where('type', 'expense')->firstOrFail();

        Sanctum::actingAs($this->intruder);

        $this->postJson('/api/transactions', [
            'category_id' => $ownersCategory->id,
            'title' => 'Transaksi nakal',
            'amount' => 50000,
            'type' => 'expense',
            'date' => '2026-12-01',
        ])->assertStatus(422)->assertJsonValidationErrors('category_id');

        $this->assertDatabaseCount('transactions', 0);
    }
}