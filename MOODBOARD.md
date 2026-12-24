# Moodboard: Seruni Skin Clinic

Arah visual landing page klinik kecantikan & perawatan kulit. Semua token di bawah ada di
`resources/css/app.css` dan dipakai juga oleh tema panel admin.

## Mood

**Lembut · bersih · tepercaya.** Feminin tanpa berlebihan, terasa klinis dan aman,
bukan salon yang ramai.

## Palet

| Peran | Nama token | Nilai kunci | Dipakai untuk |
| --- | --- | --- | --- |
| Primer | `rose` (kelopak seruni) | 500 `#b34a61`, 600 `#963a50` | Tombol utama, latar CTA, sorotan judul |
| Sekunder | `plum` | 900 `#22121b`, 950 `#180c13` | Section gelap, footer, menu mobile |
| Aksen | `gold` (champagne) | 300 `#e2bf8b`, 400 `#cfa265` | Detail kecil: nomor, garis tipis, badge di latar gelap |
| Netral | `stone` porselen 50–900 | 50 `#fcf9f8` … 900 `#1d1817` | Latar halaman, teks isi, garis pembatas |

Kontras teks isi memakai `stone-600` ke atas di latar `stone-50` (lolos WCAG AA).

## Tipografi

- **Display:** Playfair Display (serif variabel) untuk judul yang anggun.
- **Teks:** Manrope, bersih dan mudah dibaca di ukuran kecil.
- Skala fluida dengan `clamp()`: `display-xl` 2.9rem → 7.25rem, `display-lg`, `display-md`, `display-sm`, dan `lead`.

## Gaya foto

Ruang perawatan yang terang, tekstur produk dan kulit dari dekat, cahaya lembut. Tidak
memakai foto "sebelum/sesudah" yang vulgar atau wajah model stok yang terlalu sempurna.

## Signature element

**Kapsul lembut.** Bingkai foto dan kartu berbentuk kapsul yang "mekar" dari tengah saat
muncul (mask reveal kapsul), ditambah motif riak konsentris (tetes serum di permukaan air)
di latar CTA. Didukung tekstur grain halus seperti kertas (`grain`).
