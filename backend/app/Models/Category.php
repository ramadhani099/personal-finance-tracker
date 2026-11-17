<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Category extends Model
{
    protected $fillable = ['user_id', 'name', 'type'];

    public const DEFAULTS = [
        'income' => [
            'Salary', 'Freelance', 'Business', 'Investment', 'Gift', 'Other Income',
        ],
        'expense' => [
            'Food & Drinks', 'Transportation', 'Shopping', 'Entertainment',
            'Bills', 'Health', 'Education', 'Housing', 'Other Expenses',
        ],
    ];

    public static function createDefaultsFor(User $user): void
    {
        foreach (self::DEFAULTS as $type => $names) {
            foreach ($names as $name) {
                self::firstOrCreate([
                    'user_id' => $user->id,
                    'name'    => $name,
                    'type'    => $type,
                ]);
            }
        }
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }
}