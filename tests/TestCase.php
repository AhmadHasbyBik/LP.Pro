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
            'site_name' => 'Taman Rasamala',
            'tagline' => 'Rumah teduh untuk pulang',
            'whatsapp' => '0812 3000 1919',
            'email' => 'halo@contoh.test',
            'notification_email' => 'notif@contoh.test',
            'address' => 'Jl. Contoh No. 1',
            'city' => 'Bogor',
            'seo_title' => 'Taman Rasamala — Perumahan Bogor',
            'seo_description' => 'Deskripsi SEO contoh untuk pengujian.',
            'rating_value' => 4.9,
            'rating_count' => 100,
            'about_title' => 'Tentang kawasan',
            'about_body' => 'Cerita singkat.',
            'about_values' => [['title' => 'SHM per unit', 'description' => 'Rinci']],
        ]);
        Hero::query()->create(['title' => 'Rumah teduh untuk pulang setiap hari.', 'highlight' => 'pulang']);
        Stat::query()->create(['value' => 420, 'suffix' => '+', 'label' => 'Keluarga tinggal']);
        Service::query()->create(['title' => 'Tipe Jati 45/90', 'summary' => 'Ringkas', 'price_from' => 649000000, 'features' => ['LT 90 m²', 'LB 45 m²'], 'is_featured' => true]);
        Service::query()->create(['title' => 'Tipe Tersembunyi', 'summary' => 'x', 'is_active' => false]);
        ProcessStep::query()->create(['title' => 'Survei', 'description' => 'Gratis']);
        PortfolioItem::query()->create(['title' => 'Gerbang Utama', 'category' => 'Kawasan', 'image' => 'galeri/tidak-ada.jpg']);
        Testimonial::query()->create(['name' => 'Rizky', 'quote' => 'Lingkungannya hijau dan tenang.', 'rating' => 5]);
        Faq::query()->create(['question' => 'Berapa DP minimal?', 'answer' => 'Mulai 10%.']);
    }
}
