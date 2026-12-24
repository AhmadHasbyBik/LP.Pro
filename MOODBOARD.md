# Moodboard: Taman Rasamala

Arah visual landing page pengembang perumahan. Semua token di bawah ada di
`resources/css/app.css` dan dipakai juga oleh tema panel admin.

## Mood

**Teduh · lapang · meyakinkan.** Calon pembeli harus merasa kawasan ini hijau, tertata,
dan pengembangnya bisa dipercaya untuk keputusan sebesar membeli rumah.

## Palet

| Peran | Nama token | Nilai kunci | Dipakai untuk |
| --- | --- | --- | --- |
| Primer | `pine` (hijau pinus) | 500 `#2e7553`, 600 `#235e43` | Tombol utama, ikon, garis proses |
| Sekunder | `night` (malam di bawah kanopi) | 800 `#14261f`, 950 `#0a1510` | Section gelap, footer, kalkulator KPR |
| Aksen | `sun` (marigold) | 300 `#f5c76a`, 400 `#eeb043` | Harga, sorotan angka, badge promo |
| Netral | `stone` pasir 50–900 | 50 `#f8f7f3` … 900 `#191815` | Latar halaman, teks isi, garis pembatas |

Kontras teks isi memakai `stone-600` ke atas di latar `stone-50` (lolos WCAG AA).

## Tipografi

- **Display & teks:** Plus Jakarta Sans. Satu keluarga huruf, dibedakan lewat ketebalan dan jarak huruf yang rapat di ukuran besar.
- Skala fluida dengan `clamp()`: `display-xl` 2.75rem → 6.75rem, `display-lg`, `display-md`, `display-sm`, dan `lead`.

## Gaya foto

Rumah contoh, jalan kawasan, dan fasilitas di pagi atau sore hari. Langit cerah, banyak
pohon, sudut pandang setinggi mata pejalan kaki. Gambar bawaan adalah ilustrasi buatan
dan harus diganti dengan foto asli kawasan.

## Signature element

**Siluet atap pelana (gable).** Bentuk atap dipakai sebagai mask reveal foto, garis atap
ganda di hero, dan deretan atap rumah di kaki section CTA. Didukung tekstur grain halus
seperti kertas (`grain`).
