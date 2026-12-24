<?php

namespace Tests\Feature;

use App\Filament\Resources\Faqs\Pages\ListFaqs;
use App\Models\Faq;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Livewire\Livewire;
use Tests\TestCase;

class AdminMaintenanceTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seedMinimalContent();
    }

    public function test_ubah_urutan_drag_and_drop_langsung_tampil_di_situs(): void
    {
        $first = Faq::query()->first();
        $second = Faq::query()->create(['question' => 'Pertanyaan kedua?', 'answer' => 'Jawaban kedua.']);

        // Isi cache konten publik lebih dulu.
        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('faqs.0.question', $first->question));

        $this->actingAs(User::factory()->create());

        Livewire::test(ListFaqs::class)->call('reorderTable', [$second->getKey(), $first->getKey()]);

        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('faqs.0.question', 'Pertanyaan kedua?'));
    }

    public function test_favicon_dari_pengaturan_dipakai_di_halaman(): void
    {
        $this->get('/')->assertSee('href="/favicon.svg"', false);

        SiteSetting::current()->update(['favicon' => 'brand/ikon.png']);

        $this->get('/')
            ->assertSee('href="/storage/brand/ikon.png"', false)
            ->assertDontSee('href="/favicon.svg"', false);
    }
}
