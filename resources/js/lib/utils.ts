import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Daftarkan ukuran font kustom agar tidak dianggap warna & terhapus.
const twMerge = extendTailwindMerge({
    extend: {
        theme: {
            text: ['display-xl', 'display-lg', 'display-md', 'display-sm', 'lead'],
        },
    },
});

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

/** Rp350.000 → "Rp350rb", 4.800.000 → "Rp4,8jt" (ringkas untuk kartu). */
export function formatRupiahShort(value: number): string {
    if (value >= 1_000_000) {
        const jt = value / 1_000_000;
        return `Rp${jt.toLocaleString('id-ID', { maximumFractionDigits: 1 })}jt`;
    }
    if (value >= 1_000) {
        return `Rp${Math.round(value / 1_000).toLocaleString('id-ID')}rb`;
    }
    return `Rp${value.toLocaleString('id-ID')}`;
}

export function formatRupiah(value: number): string {
    return `Rp${value.toLocaleString('id-ID')}`;
}

/** Harga properti: 489.000.000 → "Rp489 jt", 1.390.000.000 → "Rp1,39 M". */
export function formatHarga(value: number): string {
    if (value >= 1_000_000_000) {
        return `Rp${(value / 1_000_000_000).toLocaleString('id-ID', { maximumFractionDigits: 2 })} M`;
    }
    if (value >= 1_000_000) {
        return `Rp${(value / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`;
    }
    return formatRupiah(value);
}

export function whatsappUrl(number: string | null, message?: string): string | null {
    if (!number) return null;
    return `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}

export function initials(name: string): string {
    return name
        .split(/\s+/)
        .filter((w) => /[A-Za-z]/.test(w[0] ?? ''))
        .slice(0, 2)
        .map((w) => w[0]!.toUpperCase())
        .join('');
}

export const EASE = [0.22, 1, 0.36, 1] as const;
