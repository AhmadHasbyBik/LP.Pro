import { INGGRIS } from './i18n';
import type { Service } from '@/types';

/**
 * Asumsi awal simulasi KPR. Angka indikatif untuk brosur; bunga sebenarnya
 * mengikuti bank & promo yang berlaku saat akad.
 */
export const KPR_DEFAULT = {
    dp: 20, // persen dari harga unit
    tenor: INGGRIS ? 30 : 15, // tahun
    bunga: INGGRIS ? 6.5 : 7.5, // persen per tahun, fixed
};

/** Event untuk memilih unit di kalkulator KPR dari kartu tipe unit. */
export const PILIH_UNIT_EVENT = 'kpr:pilih-unit';

export const KPR_LIMIT = {
    dp: { min: 5, max: 50, step: 5 },
    tenor: INGGRIS ? [10, 15, 20, 25, 30] : [5, 10, 15, 20, 25],
    bunga: { min: 3, max: INGGRIS ? 10 : 13, step: 0.25 },
};

/**
 * Cicilan KPR per bulan dengan metode anuitas (bunga tetap).
 * pokok: jumlah pinjaman, bungaTahunan: mis. 7.5 (%), tenorTahun: mis. 15.
 */
export function cicilanKpr(pokok: number, bungaTahunan: number, tenorTahun: number): number {
    const n = Math.max(1, Math.round(tenorTahun * 12));
    const r = bungaTahunan / 100 / 12;
    if (pokok <= 0) return 0;
    if (r === 0) return pokok / n;
    return (pokok * r) / (1 - Math.pow(1 + r, -n));
}

/** Unit yang harganya per unit (bukan per m² / per paket) → bisa disimulasikan. */
export function isUnitPrice(service: Service): boolean {
    return !!service.priceFrom && (!service.priceUnit || service.priceUnit.trim() === '' || service.priceUnit.trim() === '/unit');
}

/** Unit termurah → untuk label "mulai dari" di hero. */
export function cheapestUnit(services: Service[]): Service | null {
    return services.filter(isUnitPrice).reduce<Service | null>((min, s) => (!min || (s.priceFrom ?? 0) < (min.priceFrom ?? 0) ? s : min), null);
}

/** Pembulatan tampilan: ratusan ribu rupiah, atau dolar penuh pada edisi Inggris. */
export function roundCicilan(value: number, langkah = INGGRIS ? 1 : 100_000): number {
    return Math.round(value / langkah) * langkah;
}

/** Rincian pembayaran per tahun (anuitas): porsi pokok vs bunga. */
export function jadwalTahunan(pokok: number, bungaTahunan: number, tenorTahun: number): { tahun: number; pokok: number; bunga: number }[] {
    const r = bungaTahunan / 100 / 12;
    const cicilan = cicilanKpr(pokok, bungaTahunan, tenorTahun);
    let sisa = pokok;
    const out: { tahun: number; pokok: number; bunga: number }[] = [];
    for (let tahun = 1; tahun <= tenorTahun; tahun++) {
        let p = 0;
        let b = 0;
        for (let bulan = 0; bulan < 12; bulan++) {
            const bungaBulan = sisa * r;
            const pokokBulan = Math.min(sisa, cicilan - bungaBulan);
            b += bungaBulan;
            p += pokokBulan;
            sisa -= pokokBulan;
        }
        out.push({ tahun, pokok: p, bunga: b });
    }
    return out;
}
