/**
 * Bahasa situs mengikuti APP_LOCALE di .env (`id` atau `en`), dibaca dari <html lang>.
 * Teks di komponen ditulis dalam bahasa Indonesia; padanan Inggrisnya ada di
 * lang/situs-en.json dan hanya dikirim ke browser pada edisi Inggris.
 */
declare global {
    interface Window {
        __TEKS__?: Record<string, string>;
    }
}

const kamus: Record<string, string> = (typeof window !== 'undefined' && window.__TEKS__) || {};

export const INGGRIS = typeof document !== 'undefined' && document.documentElement.lang.startsWith('en');

/** Locale untuk angka dan tanggal. */
export const LOKAL = INGGRIS ? 'en-US' : 'id-ID';

/** Terjemahkan teks; {0}, {1}, … diganti nilai berikutnya. */
export function tr(teks: string, ...nilai: (string | number)[]): string {
    const hasil = kamus[teks] ?? teks;
    return nilai.length ? hasil.replace(/\{(\d)\}/g, (_, i) => String(nilai[Number(i)] ?? '')) : hasil;
}

const BAGIAN: Record<string, string> = {
    beranda: 'home',
    tentang: 'about',
    kawasan: 'community',
    'peta-kawasan': 'community-map',
    siteplan: 'site-map',
    'tipe-unit': 'floor-plans',
    simulasi: 'mortgage',
    galeri: 'gallery',
    'cara-membeli': 'how-to-buy',
    proses: 'process',
    testimoni: 'reviews',
    kontak: 'contact',
    konten: 'content',
};

/** id section dan tautan jangkar: #kontak → #contact pada edisi Inggris. */
export function bagian(id: string): string {
    return INGGRIS ? (BAGIAN[id] ?? id) : id;
}
