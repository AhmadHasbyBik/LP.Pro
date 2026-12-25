<?php

namespace App\Filament\Widgets;

use App\Filament\Pages\SiteSettings;
use App\Models\SiteSetting;
use App\Support\Lokal;
use Filament\Widgets\Widget;

/**
 * Daftar isian penting di Pengaturan Situs yang sudah dan belum diisi.
 */
class SiteChecklist extends Widget
{
    protected static ?int $sort = 5;

    protected int|string|array $columnSpan = ['default' => 'full', 'lg' => 1];

    protected string $view = 'filament.widgets.site-checklist';

    /** @return array<string, bool> */
    public static function items(): array
    {
        $s = SiteSetting::current();

        return [
            ...(Lokal::inggris() ? [__('Nomor telepon') => filled($s->phone)] : [__('Nomor WhatsApp') => filled($s->whatsapp)]),
            __('Email penerima pesan') => filled($s->notification_email) || filled($s->email),
            __('Alamat & peta lokasi') => filled($s->address) && (filled($s->maps_url) || filled($s->maps_embed_url)),
            __('Media sosial') => filled($s->instagram) || filled($s->facebook) || filled($s->tiktok),
            __('Judul & deskripsi Google') => filled($s->seo_title) && filled($s->seo_description),
            'Google Analytics' => filled($s->ga4_id),
        ];
    }

    /** @return array<string, mixed> */
    protected function getViewData(): array
    {
        $items = static::items();
        $done = count(array_filter($items));

        return [
            'items' => $items,
            'done' => $done,
            'percent' => (int) round($done / count($items) * 100),
            'settingsUrl' => SiteSettings::getUrl(),
        ];
    }
}
