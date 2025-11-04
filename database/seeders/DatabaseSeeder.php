<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        User::factory()->create(
            [
                'email' => 'supaadmin@gmail.com',
                'name' => 'Admin G',
                'password' => Hash::make("password"),
                'role' => "admin",
            ]
        );
        User::factory()->create(
            [
                'email' => 'headofsecurity@gmail.com',
                'name' => 'Admin G',
                'password' => Hash::make("headofsecurity"),
                'role' => "head of security",
            ]
        );
        User::factory()->create(
            [
                'email' => 'securitypersonnel@gmail.com',
                'name' => 'Admin G',
                'password' => Hash::make("securitypersonnel"),
                'role' => "security personnel",
            ]
        );
    }
}
