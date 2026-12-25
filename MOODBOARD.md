# Moodboard: Lawang Studio

Arah visual landing page studio arsitektur & interior. Semua token di bawah ada di
`resources/css/app.css` dan dipakai juga oleh tema panel admin.

## Mood

**Hangat · tenang · presisi.** Terasa seperti studio yang rapi dan berpengalaman, bukan
template agensi: banyak ruang kosong, garis tegas, material alami.

## Palet

| Peran | Nama token | Nilai kunci | Dipakai untuk |
| --- | --- | --- | --- |
| Primer | `clay` (terakota) | 500 `#a9482a`, 600 `#8f3a21` | Tombol utama, sorotan judul, garis proses |
| Sekunder | `ink` (grafit hangat) | 800 `#2a2724`, 950 `#161514` | Section gelap, footer, teks besar di latar terang |
| Aksen | `brass` (kuningan) | 300 `#dcc18e`, 400 `#c9a15b` | Detail kecil: nomor, garis tipis, badge di latar gelap |
| Netral | `stone` hangat 50–900 | 50 `#faf7f2` … 900 `#1c1a17` | Latar halaman, teks isi, garis pembatas |

Kontras teks isi memakai `stone-600` ke atas di latar `stone-50` (lolos WCAG AA).

## Tipografi

- **Display:** Fraunces (serif variabel), jarak huruf rapat di ukuran besar.
- **Teks:** Instrument Sans.
- Skala fluida dengan `clamp()`: `display-xl` 3rem → 7.75rem, `display-lg`, `display-md`, `display-sm`, dan `lead`.

## Gaya foto

Interior dan detail material dengan cahaya alami. Tone hangat, sedikit kontras, tanpa
orang berpose ala foto stok. Bingkai foto selalu memakai rasio konsisten (4:5 dan 3:4).

## Signature element

**Lengkung "lawang" (pintu melengkung).** Utilitas `arch` / `arch-sm` membingkai foto
"Tentang" dan hero, dibuka dengan mask reveal (`ArchReveal`). Didukung tekstur grain
halus seperti kertas di seluruh halaman (`grain`).

**Presisi gambar kerja (level Pro).** Lengkung lawang dipasangkan dengan bahasa gambar
arsitektur agar terasa teliti, bukan lembut:

- Grid kertas kalkir garis rambut (`blueprint`, `blueprint-dark`) dan skala penggaris (`ruler`, `ruler-y`).
- Garis ukur `Dimension` (ujung miring 45°) dan tanda potong `CropMarks` di sekitar foto.
- Gambar garis yang tergambar saat digulir (`drawings.tsx`): denah lantai di "Tentang",
  lengkung konsentris di CTA, garis lengkung + garis tanah berarsir di hero.
- Kop gambar (title block) di dasar hero, sudut bingkai tegas (`rounded-[2px]`).
- Interaksi: indeks layanan dengan panel pratinjau menempel, garis konstruksi proses
  dengan penunjuk tahap, grid karya asimetris dengan kursor "Lihat", lightbox dengan
  panel info + thumbnail. Semua menghormati `prefers-reduced-motion`.

