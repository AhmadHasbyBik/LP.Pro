<?php

namespace App\Support;

use DateTimeInterface;

/**
 * Format angka, uang, dan waktu sesuai bahasa situs (APP_LOCALE: `id` atau `en`).
 */
class Lokal
{
    public static function inggris(): bool
    {
        return app()->getLocale() === 'en';
    }

    public static function angka(float|int $nilai, int $desimal = 0): string
    {
        return static::inggris()
            ? number_format($nilai, $desimal)
            : number_format($nilai, $desimal, ',', '.');
    }

    public static function simbolUang(): string
    {
        return static::inggris() ? (string) config('situs.simbol_uang') : 'Rp';
    }

    public static function uang(float|int $nilai): string
    {
        return static::simbolUang().static::angka($nilai);
    }

    /** Pola tanggal + jam untuk panel admin dan email. */
    public static function polaWaktu(): string
    {
        return static::inggris() ? 'M j, Y, g:i A' : 'd M Y, H:i';
    }

    public static function waktu(?DateTimeInterface $waktu): ?string
    {
        return $waktu?->format(static::polaWaktu());
    }

    /**
     * Teks halaman publik dalam bahasa Inggris (lihat resources/js/lib/i18n.ts).
     *
     * @return array<string, string>
     */
    public static function teksSitus(): array
    {
        return json_decode((string) file_get_contents(lang_path('situs-en.json')), true) ?? [];
    }
}
