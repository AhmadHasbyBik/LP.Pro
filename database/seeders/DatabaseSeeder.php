<?php

namespace Database\Seeders;

use App\Support\Lokal;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            AdminUserSeeder::class,
            // Edisi Inggris (APP_LOCALE=en) memakai konten contoh internasional.
            Lokal::inggris() ? SiteContentSeederEn::class : SiteContentSeeder::class,
            DemoMessagesSeeder::class,
        ]);
    }
}
