<?php

namespace Tests\Feature;

use App\Mail\NewContactMessage;
use App\Models\ContactMessage;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Models\User;
use Database\Seeders\SiteContentSeederEn;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/** Edisi Inggris (APP_LOCALE=en): konten contoh, formulir, panel admin, dan kelengkapan kamus. */
class EnglishEditionTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        $this->bahasa('en');
        parent::setUp();
        Storage::fake('public');
        Mail::fake();
        RateLimiter::clear('contact-m:127.0.0.1');
        RateLimiter::clear('contact-d:127.0.0.1');
        // Gambar tidak ikut disalin dan diolah supaya tes tetap cepat.
        (new class extends SiteContentSeederEn
        {
            protected function image(string $source, string $directory): ?string
            {
                return $source;
            }
        })->run();
    }

    protected function tearDown(): void
    {
        parent::tearDown();
        $this->bahasa('id');
    }

    private function bahasa(string $kode): void
    {
        $_ENV['APP_LOCALE'] = $_SERVER['APP_LOCALE'] = $kode;
        putenv('APP_LOCALE='.$kode);
    }

    public function test_beranda_berbahasa_inggris(): void
    {
        $this->get('/')->assertOk()
            ->assertSee('<html lang="en"', false)
            ->assertSee('window.__TEKS__', false)
            ->assertDontSee('Rp', false)
            ->assertInertia(fn (Assert $page) => $page
                ->where('site.name', 'Aster Skin Clinic')
                ->has('services', Service::count()));
    }

    public function test_formulir_menerima_nomor_internasional(): void
    {
        $data = ['name' => 'Jane Miller', 'whatsapp' => '(505) 555-0123', 'email' => 'jane@example.com', 'service' => '', 'message' => 'I would like to ask about pricing.', 'website' => '', 'started_at' => now()->subSeconds(30)->getTimestampMs()];

        $this->from('/')->post('/kontak', $data)->assertSessionHasNoErrors();
        $this->assertSame(1, ContactMessage::count());
        Mail::assertQueued(NewContactMessage::class, function (NewContactMessage $mail) {
            $html = $mail->render();

            return str_contains($html, 'New message') && ! str_contains($html, 'wa.me') && ! str_contains($html, 'Pesan');
        });

        $this->from('/')->post('/kontak', ['name' => '', 'whatsapp' => '12', 'message' => 'short'] + $data)
            ->assertSessionHasErrors(['name' => __('Nama wajib diisi.')]);
        $this->assertSame('Please enter your name.', __('Nama wajib diisi.'));
    }

    /** @return array<string, array{0: string}> */
    public static function halamanAdmin(): array
    {
        return collect(['', '/heroes', '/stats', '/services', '/process-steps', '/portfolio-items', '/testimonials', '/faqs', '/contact-messages', '/pengaturan-situs', '/services/create', '/heroes/create'])
            ->mapWithKeys(fn (string $p) => ['/admin'.$p => ['/admin'.$p]])->all();
    }

    #[DataProvider('halamanAdmin')]
    public function test_panel_admin_berbahasa_inggris(string $url): void
    {
        ContactMessage::query()->create(['name' => 'Jane Miller', 'whatsapp' => '5055550123', 'message' => 'Hello there, a question.']);

        $html = $this->actingAs(User::factory()->create())->get($url)->assertOk()->getContent();
        $teks = strip_tags((string) preg_replace('#<(script|style)\b.*?</\1>#s', ' ', $html));

        $this->assertDoesNotMatchRegularExpression('/\b(yang|dan|untuk|pesan|belum|sudah|tambah|ubah|hapus|simpan|layanan|perawatan|harga|judul|gambar|lihat|pengaturan|konten)\b/i', $teks);
    }

    public function test_situs_tanpa_whatsapp_tetap_punya_nomor_us_yang_benar(): void
    {
        $this->assertSame('', (string) SiteSetting::current()->whatsappNumber());
        $this->assertSame('15055550123', SiteSetting::normalizePhone('(505) 555-0123'));
        $this->assertSame('442079460123', SiteSetting::normalizePhone('+44 20 7946 0123'));
    }

    public function test_semua_teks_punya_terjemahan(): void
    {
        $situs = json_decode(File::get(lang_path('situs-en.json')), true);
        $admin = json_decode(File::get(lang_path('en.json')), true);
        $kurang = [];

        foreach (File::allFiles(resource_path('js')) as $file) {
            preg_match_all("/\btr\('((?:[^'\\\\]|\\\\.)*)'/", $file->getContents(), $m);
            foreach ($m[1] as $teks) {
                $teks = stripslashes($teks);
                isset($situs[$teks]) || $kurang[] = $file->getFilename().': '.$teks;
            }
        }

        foreach ([...File::allFiles(app_path()), ...File::allFiles(resource_path('views'))] as $file) {
            preg_match_all("/\b__\('((?:[^'\\\\]|\\\\.)*)'/", $file->getContents(), $m);
            foreach ($m[1] as $teks) {
                $teks = stripslashes($teks);
                isset($admin[$teks]) || in_array($teks, ['FAQ', 'Hero'], true) || $kurang[] = $file->getFilename().': '.$teks;
            }
        }

        $this->assertSame([], $kurang);
    }
}
