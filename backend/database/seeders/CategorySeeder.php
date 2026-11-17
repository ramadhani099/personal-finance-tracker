<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\User;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        User::all()->each(function (User $user) {
            Category::createDefaultsFor($user);
        });
    }
}