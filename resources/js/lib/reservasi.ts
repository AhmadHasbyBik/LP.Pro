/**
 * Helper kecil untuk section Reservasi. Dipisah dari komponennya supaya
 * section lain (Perawatan) bisa memicu pilihan tanpa mengimpor chunk Reservasi.
 */
import { LOKAL } from '@/lib/i18n';
import { bagian, INGGRIS } from './i18n';

/** Dikirim saat tombol "Reservasi" di kartu perawatan diklik. detail = slug perawatan. */
export const PILIH_PERAWATAN_EVENT = 'seruni:pilih-perawatan';

export function pilihPerawatan(slug: string): void {
    window.dispatchEvent(new CustomEvent<string>(PILIH_PERAWATAN_EVENT, { detail: slug }));
    document.getElementById(bagian('reservasi'))?.scrollIntoView({ behavior: 'smooth' });
}

/** Jam praktik per hari (0 = Minggu). Ubah di sini bila jadwal klinik berbeda. */
export const JAM_PRAKTIK: Record<number, { buka: number; tutup: number } | null> = {
    0: { buka: 10, tutup: 16 },
    1: { buka: 10, tutup: 20 },
    2: { buka: 10, tutup: 20 },
    3: { buka: 10, tutup: 20 },
    4: { buka: 10, tutup: 20 },
    5: { buka: 10, tutup: 20 },
    6: { buka: 10, tutup: 20 },
};

/** Berapa jam sebelum slot paling cepat bisa dipesan untuk hari ini. */
export const JEDA_JAM = 2;

export function startOfDay(d: Date): Date {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** `n` hari ke depan mulai hari ini; hari libur (null) dilewati. */
export function hariTersedia(now: Date, n = 14): Date[] {
    const today = startOfDay(now);
    const days: Date[] = [];
    for (let i = 0; days.length < n && i < n * 2; i++) {
        const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
        if (JAM_PRAKTIK[d.getDay()] && slotUntuk(d, now).some((s) => s.tersedia)) days.push(d);
    }
    return days;
}

/** 13 → "13.00", atau "1:00 PM" pada edisi Inggris. */
function labelJam(h: number): string {
    return INGGRIS ? `${h % 12 || 12}:00 ${h < 12 ? 'AM' : 'PM'}` : `${String(h).padStart(2, '0')}.00`;
}

export type Slot = { jam: number; label: string; tersedia: boolean };

/** Slot per jam; slot terakhir satu jam sebelum tutup. */
export function slotUntuk(day: Date, now: Date): Slot[] {
    const jadwal = JAM_PRAKTIK[day.getDay()];
    if (!jadwal) return [];
    const isToday = startOfDay(day).getTime() === startOfDay(now).getTime();
    const batas = now.getHours() + now.getMinutes() / 60 + JEDA_JAM;
    const slots: Slot[] = [];
    for (let h = jadwal.buka; h < jadwal.tutup; h++) {
        slots.push({ jam: h, label: labelJam(h), tersedia: !isToday || h >= batas });
    }
    return slots;
}

export function sameDay(a: Date, b: Date): boolean {
    return startOfDay(a).getTime() === startOfDay(b).getTime();
}

export function formatTanggal(d: Date, opts: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }): string {
    return d.toLocaleDateString(LOKAL, opts);
}
