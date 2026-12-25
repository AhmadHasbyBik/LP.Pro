import { INGGRIS } from './i18n';
import type { PortfolioItem, Service } from '@/types';

/**
 * Spesifikasi ringkas sebuah tipe unit, dibaca dari daftar fitur yang diisi
 * di panel admin ("LT 72 m²", "LB 36 m²", "2 KT · 1 KM"). Bila fitur tidak
 * memuat luas, dicoba dari judul ("Tipe Kenari 36/72" = LB 36 / LT 72).
 * Fitur yang bukan spesifikasi (mis. "Balkon") dikembalikan di `lainnya`.
 */
export type Spek = {
    lt: number | null;
    lb: number | null;
    kt: number | null;
    km: number | null;
    lainnya: string[];
};

/** Pola dalam bahasa Indonesia (LT/LB/KT/KM); edisi Inggris: "Lot 4,500 sq ft", "Living 1,380 sq ft", "3 bed · 2 bath". */
const RE = INGGRIS ? {
    lt: /\bLot\s*[:=]?\s*([\d,]+)/i,
    lb: /\bLiving\s*[:=]?\s*([\d,]+)/i,
    kt: /(\d+)\s*bed/i,
    km: /(\d+(?:\.5)?)\s*bath/i,
} : {
    lt: /\bLT\s*[:=]?\s*(\d+(?:[.,]\d+)?)/i,
    lb: /\bLB\s*[:=]?\s*(\d+(?:[.,]\d+)?)/i,
    kt: /(\d+)\s*KT\b/i,
    km: /(\d+)\s*KM\b/i,
};

const angka = (match: RegExpMatchArray | null) => (match ? Number(match[1].replace(',', INGGRIS ? '' : '.')) : null);

export function parseSpek(service: Service): Spek {
    const semua = service.features.join(' · ');
    let lt = angka(semua.match(RE.lt));
    let lb = angka(semua.match(RE.lb));
    if (lt === null || lb === null) {
        const dariJudul = service.title.match(/(\d{2,3})\s*\/\s*(\d{2,4})/);
        if (dariJudul) {
            lb ??= Number(dariJudul[1]);
            lt ??= Number(dariJudul[2]);
        }
    }
    const lainnya = service.features.filter((f) => !Object.values(RE).some((re) => re.test(f)));

    return { lt, lb, kt: angka(semua.match(RE.kt)), km: angka(semua.match(RE.km)), lainnya };
}

/** "Tipe Kenari 36/72" → "Kenari": label pendek untuk pin peta & tab. */
export function namaPendek(title: string): string {
    const pendek = title
        .replace(/^(tipe|the)\s+/i, '')
        .replace(/\s+\d.*$/, '')
        .trim();
    return pendek || title;
}

/** Foto galeri yang berkategori fasilitas → titik fasilitas di peta kawasan. */
export function fasilitasDariGaleri(items: PortfolioItem[]): PortfolioItem[] {
    return items.filter((item) => /fasilitas|amenit/i.test(item.category));
}
