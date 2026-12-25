<?php

namespace Tests\Feature;

use App\Filament\Widgets\MessagesChart;
use App\Filament\Widgets\PopularServices;
use App\Filament\Widgets\SiteChecklist;
use App\Filament\Widgets\WelcomeBanner;
use App\Models\ContactMessage;
use App\Models\User;
use Database\Seeders\DemoMessagesSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Livewire\Livewire;
use Tests\TestCase;

class AdminDashboardTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedMinimalContent();
        $this->actingAs(User::factory()->create());
    }

    private function message(string $service, int $daysAgo = 0, bool $read = false): void
    {
        ContactMessage::query()->forceCreate([
            'name' => 'Budi', 'whatsapp' => '0812', 'service' => $service, 'message' => 'Halo halo halo',
            'is_read' => $read, 'created_at' => now()->subDays($daysAgo),
        ]);
    }

    public function test_banner_menampilkan_jumlah_pesan_belum_dibaca(): void
    {
        Livewire::test(WelcomeBanner::class)->assertSee('Semua pesan sudah dibaca');

        $this->message('A');
        $this->message('A', read: true);

        Livewire::test(WelcomeBanner::class)->assertSee('1 pesan');
    }

    public function test_grafik_menghitung_pesan_per_hari(): void
    {
        $this->message('A');
        $this->message('A');
        $this->message('B', 13);
        $this->message('B', 20);

        $daily = array_values(MessagesChart::daily());

        $this->assertCount(14, $daily);
        $this->assertSame(1, $daily[0]);
        $this->assertSame(2, $daily[13]);
        $this->assertSame(3, array_sum($daily));
    }

    public function test_peringkat_minat_diurutkan_dari_terbanyak(): void
    {
        Livewire::test(PopularServices::class)->assertSee('Peringkat muncul setelah ada pesan masuk');

        $this->message('Jarang');
        $this->message('Sering');
        $this->message('Sering');

        Livewire::test(PopularServices::class)->assertSeeInOrder(['Sering', 'Jarang']);
    }

    public function test_kelengkapan_situs_membaca_pengaturan(): void
    {
        $items = SiteChecklist::items();

        $this->assertTrue($items['Nomor WhatsApp']);
        $this->assertFalse($items['Google Analytics']);
        Livewire::test(SiteChecklist::class)->assertSee('Lengkapi');
    }

    public function test_pesan_contoh_tidak_dibuat_di_produksi_atau_bila_sudah_ada_pesan(): void
    {
        $env = $this->app['env'];
        $this->app['env'] = 'production';
        (new DemoMessagesSeeder)->run();
        $this->app['env'] = $env;
        $this->assertSame(0, ContactMessage::query()->count());

        (new DemoMessagesSeeder)->run();
        $this->assertSame(10, ContactMessage::query()->count());

        (new DemoMessagesSeeder)->run();
        $this->assertSame(10, ContactMessage::query()->count());
    }
}
