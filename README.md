# Seruni Skin Clinic: Landing Page + Panel Admin

Landing page satu halaman untuk klinik kecantikan & perawatan kulit, lengkap dengan panel admin
untuk mengelola semua isinya tanpa menyentuh kode. Pengunjung bisa memilih perawatan,
tanggal, dan jam lalu mengirim reservasi lewat WhatsApp. Dirancang agar bisa dipasang di
**hosting cPanel biasa** (PHP + MySQL, tanpa Node.js di server).

> Semua konten bawaan (nama "Seruni Skin Clinic", alamat, nomor, dokter, testimoni, foto) adalah
> **contoh fiktif**. Ganti sebelum situs dipublikasikan (lihat [Daftar yang harus diganti](#daftar-yang-harus-diganti)).

| Bagian | Teknologi |
| --- | --- |
| Backend | Laravel 13, PHP **8.3+** |
| Halaman publik | Inertia + React 19 + TypeScript, Tailwind CSS v4, Framer Motion, lucide-react |
| Panel admin | Filament 5 di `/admin` |
| Database | MySQL 5.7+ / MariaDB 10.3+ (lokal boleh SQLite) |
| Gambar | intervention/image (GD): otomatis jadi WebP 480/960/1600 px untuk `srcset` |

---

## Daftar isi

1. [Menjalankan di komputer sendiri](#1-menjalankan-di-komputer-sendiri)
2. [Menyiapkan file untuk diunggah](#2-menyiapkan-file-untuk-diunggah)
3. [Memasang di cPanel](#3-memasang-di-cpanel)
4. [Cron job (email notifikasi)](#4-cron-job-email-notifikasi)
5. [Memperbarui situs setelah ada perubahan kode](#5-memperbarui-situs-setelah-ada-perubahan-kode)
6. [Masalah umum](#6-masalah-umum)
7. [Daftar yang harus diganti](#daftar-yang-harus-diganti)
8. [Struktur folder](#struktur-folder)
9. [Edisi bahasa (Indonesia / Inggris)](#edisi-bahasa-indonesia--inggris)

---

## 1. Menjalankan di komputer sendiri

Kebutuhan: PHP 8.3+ (ekstensi `gd` dengan WebP, `intl`, `fileinfo`, `pdo_sqlite`/`pdo_mysql`),
Composer 2, Node.js 20+.

```bash
composer install
npm install
cp .env.example .env
```

Untuk lokal, ubah di `.env`:

```dotenv
APP_ENV=local
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000
DB_CONNECTION=sqlite        # hapus baris DB_HOST s/d DB_PASSWORD
SESSION_SECURE_COOKIE=false
MAIL_MAILER=log
ADMIN_EMAIL=admin@contoh.test
ADMIN_PASSWORD=isi-password-kuat-anda
```

Lalu:

```bash
php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed       # tabel + akun admin + konten contoh
                                 # (APP_ENV=local juga mengisi pesan contoh di Kotak Masuk)
php artisan storage:link
npm run build                    # atau `npm run dev` saat mengembangkan
php artisan serve
```

Buka `http://127.0.0.1:8000` (situs) dan `http://127.0.0.1:8000/admin` (admin).

Pemeriksaan:

```bash
php artisan test      # 20 tes: halaman, formulir kontak, gambar, panel admin
npm run types:check   # TypeScript
```

---

## Edisi bahasa (Indonesia / Inggris)

Satu kode, dua edisi. Satu situs memakai **satu bahasa**, dipilih lewat `.env` **sebelum** mengisi data awal:

| | Indonesia (bawaan) | Inggris |
| --- | --- | --- |
| `.env` | `APP_LOCALE=id` | `APP_LOCALE=en`, `APP_TIMEZONE=America/New_York` (sesuaikan) |
| Konten contoh | `SiteContentSeeder` | `SiteContentSeederEn` (**Aster Skin Clinic**, fiktif) |
| Mata uang | Rupiah | `SITE_CURRENCY=USD`, `SITE_CURRENCY_SYMBOL="$"`, `SITE_COUNTRY=US` |
| Kontak utama | WhatsApp | Formulir; WhatsApp opsional |
| Panduan klien | `PANDUAN-ADMIN.md` | `ADMIN-GUIDE.md` |

Untuk pindah edisi di komputer sendiri (**menghapus semua isi database**):

```bash
php artisan optimize:clear && php artisan migrate:fresh --seed
```

Teks panel admin dan email ada di `lang/en.json`, teks halaman publik di `lang/situs-en.json`
(kuncinya kalimat bahasa Indonesia). Bila menambah teks baru, bungkus dengan `tr('…')` (React) atau
`__('…')` (PHP) lalu tambahkan terjemahannya; `EnglishEditionTest` gagal bila ada yang terlewat.
Gambar yang memuat tulisan punya versi Inggris di `assets/en/`.

---

## 2. Menyiapkan file untuk diunggah

Server cPanel **tidak perlu Node.js**. Aset JavaScript/CSS dibangun di komputer Anda.

```bash
# 1) Bangun aset front-end (hasil di public/build)
npm run build

# 2) Pasang dependensi PHP versi produksi (tanpa paket pengembangan)
composer install --no-dev --optimize-autoloader
```

Kompres folder proyek menjadi **zip**, **tanpa** item berikut:

- `node_modules/` (tidak dipakai server, ±300 MB)
- `.env` (dibuat baru di server)
- `database/database.sqlite`
- isi `storage/app/public/` (foto contoh akan dibuat ulang oleh seeder dari folder `assets/`)
- `public/storage` (symlink, dibuat ulang di server)

Folder `public/build`, `public/css/filament`, `public/js/filament`, dan `public/fonts`
**wajib ikut**: itu aset tampilan situs dan panel admin.

> Setelah membuat zip, jalankan lagi `composer install` (tanpa `--no-dev`) agar
> komputer Anda kembali punya alat pengembangan.
>
> Jika cPanel Anda menyediakan Composer di Terminal, Anda juga boleh mengunggah tanpa
> `vendor/` lalu menjalankan `composer install --no-dev -o` di server.

---

## 3. Memasang di cPanel

### 3.1 Pilih versi PHP

cPanel » **Select PHP Version** / **MultiPHP Manager** → pilih **PHP 8.3** (atau lebih baru).

Pastikan ekstensi berikut aktif (cPanel » Select PHP Version » Extensions):
`bcmath`, `ctype`, `curl`, `dom`, `fileinfo`, `gd`, `intl`, `mbstring`, `openssl`,
`pdo_mysql`, `tokenizer`, `xml`, `zip`.

> Laravel 13 mewajibkan PHP 8.3. PHP 8.2 tidak bisa dipakai.

### 3.2 Buat database MySQL

cPanel » **MySQL® Databases**:

1. *Create New Database*, misalnya `seruni` → nama lengkapnya jadi `cpaneluser_seruni`.
2. *Add New User*, misalnya `seruni`, dengan password kuat → `cpaneluser_seruni`.
3. *Add User To Database* → centang **ALL PRIVILEGES**.

Catat nama database, user, dan password-nya.

### 3.3 Unggah file: proyek di LUAR `public_html`

Kode aplikasi (termasuk `.env`) **tidak boleh** bisa diakses dari internet. Karena itu
proyek ditaruh di luar `public_html`, dan hanya isi folder `public/` yang terbuka.

1. cPanel » **File Manager** » buka folder home (`/home/cpaneluser/`).
2. Unggah zip, lalu **Extract** sehingga menjadi `/home/cpaneluser/seruni/`
   (di dalamnya ada `app/`, `bootstrap/`, `public/`, `vendor/`, `artisan`, dst.).

Lalu pilih **salah satu** cara berikut:

#### Cara A (disarankan): arahkan document root ke `seruni/public`

Bisa dipakai untuk *addon domain* / *subdomain*, dan di banyak hosting juga untuk domain utama:

cPanel » **Domains** » klik domain » ubah **Document Root** menjadi `seruni/public` » Simpan.

Selesai, lanjut ke 3.4.

#### Cara B: domain utama tetap memakai `public_html`

1. Salin **seluruh isi** `seruni/public/` (termasuk file tersembunyi `.htaccess`) ke
   `public_html/`.
2. Edit `public_html/index.php`, ganti isinya menjadi:

   ```php
   <?php

   use Illuminate\Foundation\Application;
   use Illuminate\Http\Request;

   define('LARAVEL_START', microtime(true));

   if (file_exists($maintenance = __DIR__.'/../seruni/storage/framework/maintenance.php')) {
       require $maintenance;
   }

   require __DIR__.'/../seruni/vendor/autoload.php';

   /** @var Application $app */
   $app = require_once __DIR__.'/../seruni/bootstrap/app.php';

   // Beritahu Laravel bahwa folder publiknya adalah public_html
   $app->usePublicPath(__DIR__);

   $app->handleRequest(Request::capture());
   ```

3. Setiap kali `public/build` berubah (lihat bagian 5), salin ulang foldernya ke `public_html/build`.

### 3.4 Buat file `.env`

Di `/home/cpaneluser/seruni/`, salin `.env.example` menjadi `.env`, lalu isi semua
baris bertanda **GANTI**:

```dotenv
APP_URL=https://www.domainanda.com

DB_DATABASE=cpaneluser_seruni
DB_USERNAME=cpaneluser_seruni
DB_PASSWORD=password-database-anda

MAIL_HOST=mail.domainanda.com
MAIL_USERNAME=noreply@domainanda.com
MAIL_PASSWORD=password-email-anda
MAIL_FROM_ADDRESS="noreply@domainanda.com"

ADMIN_EMAIL=email-admin@domainanda.com
ADMIN_PASSWORD=password-admin-yang-kuat
```

- Akun email SMTP: buat di cPanel » **Email Accounts**; detail server ada di
  *Connect Devices* (biasanya `mail.domainanda.com`, port 465, SSL).
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` hanya dipakai **sekali** saat seeding untuk membuat
  akun admin pertama. Setelah login dan mengganti password lewat menu profil, kedua baris ini
  boleh dikosongkan.

### 3.5 Jalankan perintah instalasi

cPanel » **Terminal** (atau SSH):

```bash
cd ~/seruni
php -v                                   # pastikan 8.3+; kalau tidak, lihat Masalah umum
php artisan key:generate --force
php artisan migrate --force              # membuat tabel
php artisan db:seed --force              # akun admin + konten contoh + foto contoh
php artisan storage:link                 # Cara A
php artisan optimize                     # cache config/route/view agar cepat
php artisan filament:optimize            # cache komponen panel admin
```

**Untuk Cara B**, ganti `storage:link` dengan symlink manual:

```bash
ln -s ~/seruni/storage/app/public ~/public_html/storage
```

> Tidak ada Terminal? Minta hosting mengaktifkan SSH/Terminal, karena perintah di atas
> wajib dijalankan sekali. Alternatifnya adalah membuat cron sementara yang menjalankan satu perintah.

Selesai. Buka `https://www.domainanda.com` dan `https://www.domainanda.com/admin`.

### 3.6 Setelah online

- Aktifkan **SSL** (cPanel » SSL/TLS Status » AutoSSL).
- Pastikan `.env` berisi `APP_ENV=production` dan `APP_DEBUG=false`.
  Mode produksi juga membuat `robots.txt` & meta robots mengizinkan Google mengindeks situs.
- Daftarkan `https://www.domainanda.com/sitemap.xml` di Google Search Console.

---

## 4. Cron job (email notifikasi)

Email notifikasi formulir kontak dikirim lewat antrean (agar pengunjung tidak menunggu).
Antrean diproses oleh scheduler Laravel yang dipanggil cron tiap menit.

cPanel » **Cron Jobs** » *Add New Cron Job*:

- Common Settings: **Once Per Minute** (`* * * * *`)
- Command:

```bash
cd /home/cpaneluser/seruni && php artisan schedule:run >> /dev/null 2>&1
```

Jika `php` di cron masih versi lama, pakai path PHP 8.3 lengkap, misalnya:

```bash
cd /home/cpaneluser/seruni && /opt/cpanel/ea-php83/root/usr/bin/php artisan schedule:run >> /dev/null 2>&1
```

(Path persisnya bisa dilihat di Terminal: `ls /opt/cpanel/ | grep php`. Di hosting
CloudLinux biasanya `/opt/alt/php83/usr/bin/php`.)

Pesan tetap tersimpan di admin (menu **Pesan Masuk**) walaupun cron belum aktif;
yang tertunda hanya email notifikasinya.

---

## 5. Memperbarui situs setelah ada perubahan kode

Perubahan **konten** (teks, foto, harga) cukup lewat panel admin, tanpa langkah di bawah ini.

Untuk perubahan **kode**:

1. Di komputer: `npm run build` (bila ada perubahan React/CSS) dan
   `composer install --no-dev -o` (bila ada paket PHP baru).
2. Unggah file yang berubah (paling sering: `resources/`, `app/`, `public/build/`).
   Untuk Cara B, salin `public/build` ke `public_html/build`.
3. Di Terminal:

   ```bash
   cd ~/seruni
   php artisan migrate --force      # bila ada migrasi baru
   php artisan optimize:clear && php artisan filament:optimize-clear
   php artisan optimize && php artisan filament:optimize
   ```

---

## 6. Masalah umum

| Gejala | Penyebab & solusi |
| --- | --- |
| Halaman putih / *500 Server Error* | Sementara set `APP_DEBUG=true` di `.env` untuk melihat pesan error, lalu kembalikan ke `false`. Cek juga `storage/logs/`. |
| `Your Composer dependencies require a PHP version ">= 8.3"` | Versi PHP di cPanel/terminal masih lama. Ubah di *Select PHP Version*; di terminal pakai path PHP 8.3 lengkap. |
| Foto tidak muncul (404 `/storage/...`) | Symlink belum dibuat. Jalankan `php artisan storage:link` (Cara A) atau `ln -s` (Cara B). |
| Upload foto gagal / tidak jadi WebP | Ekstensi `gd` belum aktif, atau GD tanpa dukungan WebP. Cek: `php -r "var_dump(gd_info()['WebP Support']);"`. Batas upload PHP minimal 8 MB (`upload_max_filesize`, `post_max_size` di *MultiPHP INI Editor*). |
| Tampilan berantakan / tanpa gaya | `public/build` belum terunggah, atau (Cara B) belum disalin ke `public_html/build`. |
| Panel admin tanpa gaya | Folder `public/css/filament` & `public/js/filament` belum terunggah. Bisa juga dibuat ulang dengan `php artisan filament:assets`. |
| Perubahan `.env` tidak berpengaruh | Config sedang di-cache: `php artisan optimize:clear && php artisan optimize`. |
| Email notifikasi tidak terkirim | Cron belum aktif (bagian 4), atau kredensial SMTP salah. Uji: `php artisan queue:work --once` lalu lihat `storage/logs/laravel.log`. |
| `Specified key was too long` saat migrate | MySQL lama; sudah ditangani (`defaultStringLength(191)`). Pastikan memakai versi kode terbaru. |
| Lupa password admin | Di Terminal: `php artisan tinker` → `App\Models\User::where('email','email@anda')->first()->update(['password' => 'password-baru']);` |
| Formulir kontak sering ditolak "terlalu banyak pesan" padahal jarang dipakai | Situs berada di belakang Cloudflare/proxy sehingga semua pengunjung terbaca ber-IP sama. Isi `TRUSTED_PROXIES=*` di `.env`, lalu `php artisan optimize:clear && php artisan optimize`. |

---

## Daftar yang harus diganti

Semua contoh ditandai `GANTI:` di [`database/seeders/SiteContentSeeder.php`](database/seeders/SiteContentSeeder.php)
dan `.env.example`. Cara termudah adalah mengubahnya lewat panel admin setelah instalasi:

| Data | Di admin |
| --- | --- |
| Nama klinik, tagline, logo, tahun berdiri, area layanan | Pengaturan Situs » Identitas |
| WhatsApp, email, telepon, alamat, jam praktik, peta, email notifikasi | Pengaturan Situs » Kontak & Lokasi |
| Slot jam reservasi (harus sama dengan jam praktik) | file `resources/js/lib/reservasi.ts` (`JAM_PRAKTIK`), lalu `npm run build` |
| Instagram, TikTok, Facebook, YouTube, LinkedIn, Pinterest | Pengaturan Situs » Media Sosial |
| Cerita & nilai klinik, foto "Tentang" | Pengaturan Situs » Tentang Klinik |
| Judul ajakan (CTA) & catatan footer | Pengaturan Situs » Ajakan & Footer |
| Judul/deskripsi SEO, gambar share, ID Google Analytics 4, rating Google | Pengaturan Situs » SEO & Analitik |
| Judul, foto, tombol, dan "jumlah ulasan" di banner utama | Konten Halaman » Hero |
| Angka pencapaian | Konten Halaman » Angka Pencapaian |
| Perawatan, harga mulai, durasi | Konten Halaman » Perawatan |
| Alur perawatan | Konten Halaman » Alur Perawatan |
| Foto klinik (semua foto bawaan adalah **ilustrasi buatan**, bukan foto asli) | Konten Halaman » Galeri Klinik |
| Testimoni (pakai testimoni asli, dengan izin tertulis pasien) | Konten Halaman » Testimoni Pasien |
| Klaim medis (dokter, BPOM, hasil perawatan) | Sesuaikan dengan izin praktik dan aturan promosi layanan kesehatan yang berlaku |
| Pertanyaan umum | Konten Halaman » FAQ |
| Database, SMTP, akun admin awal, domain | file `.env` |
| Favicon | `public/favicon.svg`, `public/favicon.ico`, `public/apple-touch-icon.png` |

---

## Struktur folder

```
app/
  Filament/            Panel admin: Resources (konten), Pages/SiteSettings, Widgets
  Http/Controllers/    HomeController (halaman), ContactController (formulir), SeoController (sitemap/robots)
  Http/Requests/       Validasi formulir kontak (honeypot, anti-bot)
  Mail/                Email notifikasi pesan baru
  Models/              SiteSetting, Hero, Stat, Service, ProcessStep, PortfolioItem, Testimonial, Faq, ContactMessage
  Observers/           Bersihkan cache konten tiap ada perubahan di admin
  Support/             SiteContent (data halaman + cache), ResponsiveImage (konversi WebP)
assets/                Foto contoh yang dipakai seeder
database/
  migrations/          Struktur tabel
  seeders/             Akun admin + konten contoh (bertanda GANTI)
public/
  build/               Hasil `npm run build` (wajib diunggah)
  fonts/               Font self-host (Playfair Display, Manrope, lisensi OFL)
  .htaccess            Rewrite + kompresi gzip + cache aset
resources/
  css/app.css          Token desain (warna, tipografi fluid, animasi)
  js/pages/home.tsx    Halaman utama
  js/lib/reservasi.ts  Jam praktik & slot reservasi (dipakai section Reservasi)
  js/components/site/  Section-section halaman (hero, perawatan, reservasi, galeri, lightbox, dst.)
  views/app.blade.php  Kerangka HTML: SEO, Open Graph, JSON-LD, GA4
routes/
  web.php              /, /kontak, /sitemap.xml, /robots.txt
  console.php          Jadwal pemrosesan antrean email
tests/                 Tes otomatis (PHPUnit)
```

### Catatan performa

Hasil Lighthouse 12 pada mode produksi (dengan gzip & OPcache, seperti di hosting):

| | Performance | Accessibility | Best Practices | SEO |
| --- | --- | --- | --- | --- |
| Mobile | 91–93 | 100 | 100 | 100 |
| Desktop | 99–100 | 100 | 100 | 100 |

Yang menjaga skor ini: hero tampil lebih dulu dan section bawah dimuat sesaat kemudian
sebagai chunk terpisah; fitur animasi dimuat async; animasi pembuka hero memakai CSS;
font self-host disubset (±93 KB); gambar WebP responsif dengan `srcset` dan lazy-load;
peta Google dimuat hanya saat discroll. `.htaccess` sudah menyalakan gzip dan cache
aset. Pastikan hosting Anda mengaktifkan `mod_deflate` & `mod_expires` (umumnya sudah aktif).
