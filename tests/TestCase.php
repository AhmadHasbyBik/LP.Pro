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
            'site_name' => 'Seruni Skin Clinic',
            'tagline' => 'Kulit sehat, dirawat dengan tenang.',
            'whatsapp' => '0812 2600 1616',
            'email' => 'halo@contoh.test',
            'notification_email' => 'notif@contoh.test',
            'address' => 'Jl. Contoh No. 1',
            'city' => 'Semarang',
            'seo_title' => 'Seruni Skin Clinic — Klinik Kulit Semarang',
            'seo_description' => 'Deskripsi SEO contoh untuk pengujian.',
            'rating_value' => 4.9,
            'rating_count' => 100,
            'about_title' => 'Tentang klinik',
            'about_body' => 'Cerita singkat.',
            'about_values' => [['title' => 'Analisis dulu', 'description' => 'Baru tindakan']],
        ]);
        Hero::query()->create(['title' => 'Kulit sehat, dirawat dengan tenang.', 'highlight' => 'dirawat dengan tenang.']);
        Stat::query()->create(['value' => 12000, 'suffix' => '+', 'label' => 'Kunjungan pasien']);
        Service::query()->create(['title' => 'Facial Signature', 'summary' => 'Ringkas', 'price_from' => 350000, 'price_unit' => '/sesi', 'price_note' => '75 menit', 'is_featured' => true]);
        Service::query()->create(['title' => 'Perawatan Tersembunyi', 'summary' => 'x', 'is_active' => false]);
        ProcessStep::query()->create(['title' => 'Analisis kulit', 'description' => 'Gratis']);
        PortfolioItem::query()->create(['title' => 'Ruang Tunggu', 'category' => 'Ruang Klinik', 'image' => 'galeri/tidak-ada.jpg']);
        Testimonial::query()->create(['name' => 'Rina', 'quote' => 'Dokternya sabar menjelaskan.', 'rating' => 5]);
        Faq::query()->create(['question' => 'Apakah analisis kulit gratis?', 'answer' => 'Ya, untuk kunjungan pertama.']);
    }
}
