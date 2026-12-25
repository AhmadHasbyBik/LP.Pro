/**
 * Mengisi formulir kontak dari tombol lain di halaman (kartu layanan, kalkulator, reservasi).
 * Dipakai bila nomor WhatsApp kosong, sehingga formulir menjadi jalur utama.
 */
export type IsianFormulir = { service?: string; message?: string; name?: string };

const ISI_FORMULIR_EVENT = 'situs:isi-formulir';

// Section Kontak dimuat belakangan; isian disimpan sampai formulirnya siap.
let tertunda: IsianFormulir | null = null;

export function isiFormulir(isian: IsianFormulir): void {
    tertunda = isian;
    window.dispatchEvent(new Event(ISI_FORMULIR_EVENT));
}

/** Dipanggil formulir kontak. Mengembalikan fungsi untuk berhenti mendengarkan. */
export function saatIsiFormulir(terapkan: (isian: IsianFormulir) => void): () => void {
    const jalankan = () => {
        if (!tertunda) return;
        terapkan(tertunda);
        tertunda = null;
    };
    jalankan();
    window.addEventListener(ISI_FORMULIR_EVENT, jalankan);
    return () => window.removeEventListener(ISI_FORMULIR_EVENT, jalankan);
}
