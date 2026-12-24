<?php

namespace Tests\Feature;

use Database\Seeders\SiteContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * Konten contoh tema properti: tipe unit, galeri, dan gambar ilustrasi
 * harus lengkap agar situs langsung tampil utuh setelah instalasi.
 */
class SiteContentSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeder_mengisi_konten_properti_lengkap(): void
    {
        Storage::fake('public');

        $this->seed(SiteContentSeeder::class);

        $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->where('site.name', 'Taman Rasamala')
            ->where('hero.highlight', 'pulang')
            ->has('services', 4)
            ->where('services.0.priceFrom', 489000000)
            ->where('services.0.priceUnit', null)
            ->where('services.1.featured', true)
            ->has('stats', 4)
            ->has('process', 5)
            ->where('portfolio.categories', ['Rumah Contoh', 'Kawasan', 'Fasilitas', 'Progres Pembangunan'])
            ->has('portfolio.items', 12)
            ->has('testimonials', 5)
            ->has('faqs', 6));

        // Semua ilustrasi contoh tersalin ke storage publik.
        foreach (['hero/hero-utama.jpg', 'unit/unit-jati.jpg', 'tentang/tentang-kami.jpg', 'seo/og-default.jpg', 'galeri/gerbang-utama.jpg'] as $path) {
            Storage::disk('public')->assertExists($path);
        }
    }

    public function test_seeder_aman_dijalankan_ulang(): void
    {
        Storage::fake('public');

        $this->seed(SiteContentSeeder::class);
        $this->seed(SiteContentSeeder::class);

        $this->get('/')->assertInertia(fn (Assert $page) => $page->has('services', 4)->has('portfolio.items', 12));
    }
}
