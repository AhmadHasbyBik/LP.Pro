<?php

namespace Tests;

use App\Models\Faq;
use App\Models\Hero;
use App\Models\PortfolioItem;
use App\Models\ProcessStep;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Models\Stat;
use App\Models\Testimonial;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    /**
     * Konten minimal (tanpa gambar) untuk menguji halaman publik.
     */
    protected function seedMinimalContent(): void
    {
        SiteSetting::query()->create([
            'site_name' => 'Lawang Studio',
            'tagline' => 'Ruang yang tenang',
            'whatsapp' => '0812 2000 1717',
            'email' => 'halo@contoh.test',
            'notification_email' => 'notif@contoh.test',
            'address' => 'Jl. Contoh No. 1',
            'city' => 'Bandung',
            'seo_title' => 'Lawang Studio — Arsitek Bandung',
            'seo_description' => 'Deskripsi SEO contoh untuk pengujian.',
            'rating_value' => 4.9,
            'rating_count' => 100,
            'about_title' => 'Tentang kami',
            'about_body' => 'Cerita singkat.',
            'about_values' => [['title' => 'RAB transparan', 'description' => 'Rinci']],
        ]);
        Hero::query()->create(['title' => 'Ruang yang tenang, dibangun dengan teliti.', 'highlight' => 'tenang']);
        Stat::query()->create(['value' => 240, 'suffix' => '+', 'label' => 'Proyek selesai']);
        Service::query()->create(['title' => 'Desain Interior', 'summary' => 'Ringkas', 'price_from' => 350000, 'price_unit' => '/m²', 'is_featured' => true]);
        Service::query()->create(['title' => 'Layanan Tersembunyi', 'summary' => 'x', 'is_active' => false]);
        ProcessStep::query()->create(['title' => 'Konsultasi', 'description' => 'Gratis']);
        PortfolioItem::query()->create(['title' => 'Dapur', 'category' => 'Renovasi', 'image' => 'galeri/tidak-ada.jpg']);
        Testimonial::query()->create(['name' => 'Rina', 'quote' => 'Mantap sekali hasilnya.', 'rating' => 5]);
        Faq::query()->create(['question' => 'Apakah konsultasi gratis?', 'answer' => 'Ya, gratis.']);
    }
}
