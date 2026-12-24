<?php

namespace Tests\Feature;

use Database\Seeders\SiteContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * Konten contoh tema klinik: perawatan, galeri, dan ilustrasi harus lengkap
 * agar situs langsung tampil utuh setelah instalasi.
 */
class SiteContentSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeder_mengisi_konten_klinik_lengkap(): void
    {
        Storage::fake('public');

        $this->seed(SiteContentSeeder::class);

        $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->where('site.name', 'Seruni Skin Clinic')
            ->where('hero.highlight', 'dirawat dengan tenang.')
            ->where('hero.primaryCta.url', '#reservasi')
            ->has('services', 6)
            ->where('services.0.slug', 'facial-signature-seruni')
            ->where('services.0.featured', true)
            ->where('services.0.priceFrom', 350000)
            ->where('services.0.priceUnit', '/sesi')
            ->where('services.0.priceNote', '75 menit')
            ->has('stats', 4)
            ->has('process', 5)
            ->where('portfolio.categories', ['Ruang Klinik', 'Perawatan', 'Produk'])
            ->has('portfolio.items', 9)
            ->has('testimonials', 5)
            ->has('faqs', 6));

        // Semua ilustrasi contoh tersalin ke storage publik.
        foreach (['hero/hero-utama.jpg', 'perawatan/perawatan-facial.jpg', 'tentang/tentang-kami.jpg', 'seo/og-default.jpg', 'galeri/ruang-tunggu.jpg'] as $path) {
            Storage::disk('public')->assertExists($path);
        }
    }

    public function test_jam_praktik_sesuai_slot_reservasi(): void
    {
        Storage::fake('public');

        $this->seed(SiteContentSeeder::class);

        // Slot reservasi (resources/js/lib/reservasi.ts): Senin–Sabtu 10–20, Minggu 10–16.
        $this->get('/')->assertInertia(fn (Assert $page) => $page
            ->where('site.openingHours', 'Senin–Sabtu 10.00–20.00, Minggu 10.00–16.00 WIB'));
    }

    public function test_seeder_aman_dijalankan_ulang(): void
    {
        Storage::fake('public');

        $this->seed(SiteContentSeeder::class);
        $this->seed(SiteContentSeeder::class);

        $this->get('/')->assertInertia(fn (Assert $page) => $page->has('services', 6)->has('portfolio.items', 9));
    }
}
