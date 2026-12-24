<?php

namespace Tests\Feature;

use App\Filament\Pages\SiteSettings;
use App\Filament\Resources\ContactMessages\ContactMessageResource;
use App\Filament\Resources\Faqs\Pages\EditFaq;
use App\Filament\Resources\Services\Pages\CreateService;
use App\Models\ContactMessage;
use App\Models\Faq;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Livewire\Livewire;
use Tests\TestCase;

class AdminPanelTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedMinimalContent();
    }

    private function admin(): User
    {
        return User::factory()->create(['email' => 'admin@contoh.test']);
    }

    public function test_tamu_diarahkan_ke_login(): void
    {
        $this->get('/admin')->assertRedirect('/admin/login');
        $this->get('/admin/login')->assertOk()->assertSee('Taman Rasamala');
    }

    public function test_semua_halaman_admin_bisa_dibuka(): void
    {
        $this->actingAs($this->admin());

        foreach ([
            '/admin', '/admin/heroes', '/admin/stats', '/admin/services', '/admin/services/create',
            '/admin/process-steps', '/admin/portfolio-items', '/admin/testimonials', '/admin/faqs',
            '/admin/contact-messages', '/admin/pengaturan-situs', '/admin/profile',
        ] as $url) {
            $this->get($url)->assertOk();
        }
    }

    public function test_tombol_lihat_situs_ada_di_header(): void
    {
        $this->actingAs($this->admin())->get('/admin')->assertSee('Lihat Situs');
    }

    public function test_ubah_faq_di_admin_langsung_tampil_di_situs(): void
    {
        $this->actingAs($this->admin());
        $faq = Faq::query()->first();

        Livewire::test(EditFaq::class, ['record' => $faq->getRouteKey()])
            ->fillForm(['question' => 'Apakah bisa cicilan?', 'answer' => 'Bisa, bertahap sesuai progres.'])
            ->call('save')
            ->assertHasNoFormErrors();

        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('faqs.0.question', 'Apakah bisa cicilan?'));
    }

    public function test_buat_tipe_unit_baru_dari_admin(): void
    {
        $this->actingAs($this->admin());

        Livewire::test(CreateService::class)
            ->fillForm(['title' => 'Kavling Siap Bangun', 'summary' => 'Bangun sesuai selera', 'price_from' => 4200000, 'price_unit' => '/m²', 'is_active' => true])
            ->call('create')
            ->assertHasNoFormErrors();

        $this->get('/')->assertInertia(fn (Assert $page) => $page->has('services', 2)->where('services.1.slug', 'kavling-siap-bangun')->where('services.1.priceUnit', '/m²'));
    }

    public function test_pengaturan_situs_tersimpan(): void
    {
        $this->actingAs($this->admin());

        Livewire::test(SiteSettings::class)
            ->fillForm([
                'site_name' => 'Taman Rasamala Baru',
                'whatsapp' => '081299998888',
                'maps_embed_url' => '<iframe src="https://www.google.com/maps/embed?pb=abc" width="600"></iframe>',
                'ga4_id' => 'G-ABC123',
            ])
            ->call('save')
            ->assertHasNoFormErrors();

        $this->get('/')->assertInertia(fn (Assert $page) => $page
            ->where('site.name', 'Taman Rasamala Baru')
            ->where('site.whatsappNumber', '6281299998888')
            ->where('site.mapsEmbedUrl', 'https://www.google.com/maps/embed?pb=abc'));
    }

    public function test_ga4_id_divalidasi(): void
    {
        $this->actingAs($this->admin());

        Livewire::test(SiteSettings::class)
            ->fillForm(['ga4_id' => 'UA-12345'])
            ->call('save')
            ->assertHasFormErrors(['ga4_id']);
    }

    public function test_badge_pesan_belum_dibaca(): void
    {
        ContactMessage::query()->create(['name' => 'A', 'whatsapp' => '0812', 'message' => 'Halo halo halo']);
        ContactMessage::query()->create(['name' => 'B', 'whatsapp' => '0813', 'message' => 'Halo halo halo', 'is_read' => true]);

        $this->assertSame('1', ContactMessageResource::getNavigationBadge());

        ContactMessage::query()->first()->markAsRead();
        $this->assertNull(ContactMessageResource::getNavigationBadge());
    }

    public function test_link_balas_whatsapp(): void
    {
        $msg = ContactMessage::query()->create(['name' => 'Budi', 'whatsapp' => '0812 3456 7890', 'service' => 'Tipe Kenari 36/72', 'message' => 'Halo halo halo']);

        $this->assertStringStartsWith('https://wa.me/6281234567890?text=Halo%20Budi', $msg->whatsappReplyUrl('Taman Rasamala'));
    }
}
