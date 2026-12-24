<?php

namespace Tests\Feature;

use App\Mail\NewContactMessage;
use App\Models\ContactMessage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Tests\TestCase;

class ContactFormTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedMinimalContent();
        Mail::fake();
        RateLimiter::clear('contact-m:127.0.0.1');
        RateLimiter::clear('contact-d:127.0.0.1');
    }

    private function payload(array $override = []): array
    {
        return array_merge([
            'name' => 'Budi Santoso',
            'whatsapp' => '0812-3456-7890',
            'email' => 'budi@contoh.test',
            'service' => 'Tipe Jati 45/90',
            'message' => 'Saya ingin survei hari Sabtu, rencana KPR DP 20%.',
            'website' => '',
            'started_at' => now()->subSeconds(30)->getTimestampMs(),
        ], $override);
    }

    public function test_pesan_valid_disimpan_dan_email_diantrekan(): void
    {
        $this->from('/')->post('/kontak', $this->payload())
            ->assertRedirect('/')
            ->assertSessionHasNoErrors()
            ->assertSessionHas('contact', 'sent');

        $message = ContactMessage::query()->sole();
        $this->assertSame('081234567890', $message->whatsapp);
        $this->assertFalse($message->is_read);

        Mail::assertQueued(NewContactMessage::class, fn ($mail) => $mail->hasTo('notif@contoh.test'));
    }

    public function test_validasi_berbahasa_indonesia(): void
    {
        $this->from('/')->post('/kontak', $this->payload(['name' => '', 'whatsapp' => '12345', 'message' => 'pendek']))
            ->assertSessionHasErrors([
                'name' => 'Nama wajib diisi.',
                'whatsapp' => 'Nomor WhatsApp tidak valid. Contoh: 0812 3456 7890.',
                'message' => 'Pesan minimal 10 karakter.',
            ]);

        $this->assertSame(0, ContactMessage::count());
    }

    public function test_honeypot_menolak_bot(): void
    {
        $this->from('/')->post('/kontak', $this->payload(['website' => 'https://spam.example']))
            ->assertSessionHasErrors('website');

        $this->assertSame(0, ContactMessage::count());
        Mail::assertNothingQueued();
    }

    public function test_kiriman_terlalu_cepat_ditolak(): void
    {
        $this->from('/')->post('/kontak', $this->payload(['started_at' => now()->getTimestampMs()]))
            ->assertSessionHasErrors('message');
    }

    public function test_rate_limit_per_menit(): void
    {
        for ($i = 0; $i < 3; $i++) {
            $this->from('/')->post('/kontak', $this->payload())->assertSessionHasNoErrors();
        }

        $this->from('/')->post('/kontak', $this->payload())
            ->assertRedirect('/')
            ->assertSessionHasErrors('message');

        $this->assertSame(3, ContactMessage::count());
    }
}
