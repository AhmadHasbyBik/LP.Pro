<?php

namespace Tests\Feature;

use App\Models\Service;
use App\Support\SiteContent;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class HomePageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedMinimalContent();
    }

    public function test_halaman_utama_mengirim_props_konten(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('home')
                ->where('site.name', 'Taman Rasamala')
                ->where('site.whatsappNumber', '6281230001919')
                ->where('hero.highlight', 'pulang')
                ->has('stats', 1)
                ->has('services', 1) // tipe tersembunyi tidak ikut
                ->where('services.0.priceFrom', 649000000)
                ->where('services.0.features', ['LT 90 m²', 'LB 45 m²'])
                ->has('process', 1)
                ->has('portfolio.items', 1)
                ->where('portfolio.categories', ['Kawasan'])
                ->has('testimonials', 1)
                ->has('faqs', 1)
                ->missing('seo'));
    }

    public function test_seo_dirender_server_side_tanpa_javascript(): void
    {
        $html = $this->get('/')->assertOk()->getContent();

        $this->assertStringContainsString('<title inertia>Taman Rasamala — Perumahan Bogor</title>', $html);
        $this->assertStringContainsString('<meta name="description" content="Deskripsi SEO contoh untuk pengujian.">', $html);
        $this->assertStringContainsString('property="og:title"', $html);
        $this->assertStringContainsString('"@type":"RealEstateAgent"', $html);
        $this->assertStringContainsString('"@type":"FAQPage"', $html);
        $this->assertStringContainsString('Berapa DP minimal?', $html);
        $this->assertStringContainsString('<noscript>', $html);
    }

    public function test_ga4_hanya_dimuat_bila_id_diisi(): void
    {
        $this->assertStringNotContainsString('googletagmanager', $this->get('/')->getContent());

        \App\Models\SiteSetting::current()->update(['ga4_id' => 'G-TEST123']);

        $this->assertStringContainsString('G-TEST123', $this->get('/')->getContent());
    }

    public function test_cache_dibersihkan_otomatis_saat_konten_disimpan(): void
    {
        $this->assertSame('Tipe Jati 45/90', SiteContent::get()['services'][0]['title']);

        Service::query()->where('title', 'Tipe Jati 45/90')->first()->update(['title' => 'Tipe Jati 45/90 Hook']);

        $this->assertSame('Tipe Jati 45/90 Hook', SiteContent::get()['services'][0]['title']);

        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('services.0.title', 'Tipe Jati 45/90 Hook'));
    }

    public function test_sitemap_dan_robots(): void
    {
        $this->get('/sitemap.xml')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/xml; charset=UTF-8')
            ->assertSee('<loc>'.url('/').'</loc>', false);

        $this->get('/robots.txt')->assertOk()->assertSee('User-agent: *');
    }
}
