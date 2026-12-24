<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class AdminUserSeeder extends Seeder
{
    /**
     * Membuat akun admin awal dari .env (ADMIN_EMAIL & ADMIN_PASSWORD).
     * Bila akun sudah ada, password TIDAK ditimpa.
     */
    public function run(): void
    {
        $email = config('admin.email');
        $password = config('admin.password');

        if (blank($email) || blank($password)) {
            $this->command?->warn('ADMIN_EMAIL / ADMIN_PASSWORD belum diisi di .env, akun admin tidak dibuat.');
            $this->command?->warn('Isi .env lalu jalankan: php artisan db:seed --class=AdminUserSeeder');

            return;
        }

        $user = User::query()->firstOrCreate(
            ['email' => $email],
            ['name' => config('admin.name'), 'password' => $password, 'email_verified_at' => now()],
        );

        $this->command?->info($user->wasRecentlyCreated
            ? "Akun admin dibuat: {$email}"
            : "Akun admin sudah ada: {$email} (password tidak diubah)");
    }
}
