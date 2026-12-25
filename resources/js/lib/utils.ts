import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';
import { INGGRIS, LOKAL } from './i18n';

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

/** Harga lengkap: "Rp350.000" pada edisi Indonesia, "$350" pada edisi Inggris. */
export function formatUang(value: number): string {
    return `${INGGRIS ? (document.documentElement.dataset.uang ?? '$') : 'Rp'}${value.toLocaleString(LOKAL)}`;
}

/** Harga properti: 489.000.000 → "Rp489 jt", 1.390.000.000 → "Rp1,39 M"; edisi Inggris selalu lengkap: "$518,000". */
export function formatHarga(value: number): string {
    if (INGGRIS) return formatUang(value);
    if (value >= 1_000_000_000) {
        return `Rp${(value / 1_000_000_000).toLocaleString('id-ID', { maximumFractionDigits: 2 })} M`;
    }
    if (value >= 1_000_000) {
        return `Rp${(value / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`;
    }
    return formatUang(value);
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
