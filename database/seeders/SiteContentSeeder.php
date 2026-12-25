<?php

namespace Database\Seeders;

use App\Models\Faq;
use App\Models\Hero;
use App\Models\PortfolioItem;
use App\Models\ProcessStep;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Models\Stat;
use App\Models\Testimonial;
use App\Support\Lokal;
use App\Support\SiteContent;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Konten contoh untuk klien fiktif "Seruni Skin Clinic" (klinik perawatan kulit, Semarang).
 *
 * Klaim medis sengaja dibuat hati-hati: tidak ada janji hasil. Sesuaikan dengan
 * izin praktik, kompetensi dokter, dan aturan promosi layanan kesehatan yang berlaku.
 *
 * Semua baris bertanda "GANTI:" adalah contoh dan WAJIB diganti dengan data asli
 * (bisa langsung lewat panel admin /admin, tidak perlu mengubah file ini).
 *
 * Aman dijalankan ulang: daftar (layanan, galeri, dst.) hanya diisi bila masih kosong.
 *
 * Foto galeri dibaca dari folder assets/gallery/{kategori}/*.jpg
 * → nama folder menjadi kategori, nama file menjadi judul.
 */
class SiteContentSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedSettings();
        $this->seedHero();
        $this->seedStats();
        $this->seedServices();
        $this->seedProcess();
        $this->seedPortfolio();
        $this->seedTestimonials();
        $this->seedFaqs();

        SiteContent::flush();
    }

    /**
     * Salin gambar dari folder assets/ ke storage publik. Mengembalikan path relatif.
     */
    protected function image(string $source, string $directory): ?string
    {
        $path = base_path('assets/'.$source);
        $inggris = base_path('assets/en/'.$source);

        // Gambar yang memuat tulisan punya versi Inggris di assets/en/.
        if (Lokal::inggris() && File::exists($inggris)) {
            $path = $inggris;
        }

        if (! File::exists($path)) {
            return null;
        }

        $target = $directory.'/'.Str::slug(pathinfo($path, PATHINFO_FILENAME)).'.'.strtolower(pathinfo($path, PATHINFO_EXTENSION));
        Storage::disk('public')->put($target, File::get($path));

        return $target;
    }

    protected function seedSettings(): void
    {
        if (SiteSetting::query()->exists()) {
            return;
        }

        SiteSetting::query()->create([
            // GANTI: identitas usaha
            'site_name' => 'Seruni Skin Clinic',
            'tagline' => 'Kulit sehat, dirawat dengan tenang.',
            'business_type' => 'Klinik kecantikan & perawatan kulit',
            'service_area' => 'Semarang & sekitarnya',
            'founded_year' => '2016',

            // GANTI: kontak (nomor & alamat di bawah fiktif)
            'whatsapp' => '0812 2600 1616',
            'whatsapp_message' => 'Halo Seruni Skin Clinic, saya ingin konsultasi tentang perawatan kulit.',
            'email' => 'halo@seruniclinic.id',
            'notification_email' => 'halo@seruniclinic.id',
            'phone' => '(024) 8600 1616',
            'address' => 'Jl. Kawi Raya No. 16, Candisari',
            'city' => 'Semarang',
            'province' => 'Jawa Tengah',
            'postal_code' => '50257',
            // Jam ini juga dipakai slot reservasi (resources/js/lib/reservasi.ts).
            'opening_hours' => 'Senin–Sabtu 10.00–20.00, Minggu 10.00–16.00 WIB',
            'maps_url' => 'https://maps.google.com/?q=Candisari,+Semarang',
            'maps_embed_url' => 'https://www.google.com/maps?q=Candisari%2C%20Semarang&z=15&output=embed',
            'latitude' => -7.0108,
            'longitude' => 110.4196,

            // GANTI: media sosial
            'instagram' => 'https://instagram.com/seruniclinic',
            'tiktok' => 'https://tiktok.com/@seruniclinic',
            'youtube' => 'https://youtube.com/@seruniclinic',

            // GANTI: cerita & nilai klinik
            'about_eyebrow' => 'Tentang Seruni',
            'about_title' => 'Klinik kecil yang memilih mendengarkan lebih lama.',
            'about_body' => "Seruni Skin Clinic dibuka di Semarang pada 2016 oleh dua dokter yang ingin perawatan kulit terasa seperti kunjungan ke teman yang paham, bukan ke etalase produk. Setiap pasien baru diawali analisis kulit dan obrolan tentang kebiasaan sehari-hari, sebelum ada satu tindakan pun.\n\nHari ini tim kami terdiri dari dokter, perawat, dan terapis yang dilatih untuk menjelaskan dengan bahasa sederhana: apa yang dilakukan, kenapa, dan apa yang bisa Anda harapkan secara realistis.",
            'about_image' => $this->image('images/tentang-kami.jpg', 'tentang'),
            'about_image_secondary' => $this->image('images/tentang-detail.jpg', 'tentang'),
            'about_values' => [
                ['title' => 'Analisis dulu, baru tindakan', 'description' => 'Rencana perawatan disusun dari kondisi kulit Anda, bukan dari promo bulan ini.'],
                ['title' => 'Ditangani dokter', 'description' => 'Tindakan medis dikerjakan atau diawasi langsung oleh dokter yang menangani Anda.'],
                ['title' => 'Harga tertulis di awal', 'description' => 'Estimasi biaya dijelaskan sebelum tindakan. Tidak ada paket yang dipaksakan.'],
                ['title' => 'Alat steril, ruang privat', 'description' => 'Ruang perawatan tertutup dan alat sekali pakai untuk tindakan yang membutuhkannya.'],
            ],

            'cta_title' => 'Kulit sehat dimulai dari satu percakapan.',
            'cta_body' => 'Ceritakan keluhan Anda. Analisis kulit pertama gratis bersama dokter, tanpa kewajiban mengambil perawatan apa pun.',
            'cta_button_label' => 'Konsultasi via WhatsApp',
            'footer_note' => 'Klinik kecantikan & perawatan kulit di Semarang. Merawat kulit dengan tenang dan jujur sejak 2016.',

            // GANTI: SEO
            'seo_title' => 'Seruni Skin Clinic — Klinik Kecantikan & Perawatan Kulit Semarang',
            'seo_description' => 'Klinik perawatan kulit di Semarang. Facial, perawatan jerawat, chemical peeling, laser, dan skin booster yang ditangani dokter. Analisis kulit pertama gratis, reservasi lewat WhatsApp.',
            'seo_keywords' => 'klinik kecantikan semarang, klinik kulit semarang, facial semarang, perawatan jerawat semarang, chemical peeling semarang',
            'og_image' => $this->image('images/og-default.jpg', 'seo'),
            'ga4_id' => null, // GANTI: isi G-XXXXXXX bila memakai Google Analytics 4
            'price_range' => '$$',
            'rating_value' => 4.9,
            'rating_count' => 412,
        ]);
    }

    protected function seedHero(): void
    {
        if (Hero::query()->exists()) {
            return;
        }

        Hero::query()->create([
            'eyebrow' => 'Klinik perawatan kulit · Semarang',
            'title' => 'Kulit sehat, dirawat dengan tenang.',
            'highlight' => 'dirawat dengan tenang.',
            'subtitle' => 'Perawatan wajah dan kulit yang diawali analisis bersama dokter. Rencana yang jujur, ruang yang privat, dan jadwal yang bisa Anda pilih sendiri.',
            'primary_cta_label' => 'Reservasi Sekarang',
            'primary_cta_url' => '#reservasi',
            'secondary_cta_label' => 'Lihat Perawatan',
            'secondary_cta_url' => '#perawatan',
            'image' => $this->image('images/hero-utama.jpg', 'hero'),
            'image_secondary' => $this->image('images/hero-detail.jpg', 'hero'),
            'image_alt' => 'Ruang perawatan klinik dengan kursi facial, lampu lembut, dan rak produk perawatan kulit',
            'trust_value' => '4,9/5',
            'trust_label' => 'dari 412 ulasan Google', // GANTI
            'is_active' => true,
        ]);
    }

    protected function seedStats(): void
    {
        if (Stat::query()->exists()) {
            return;
        }

        // GANTI: angka pencapaian asli
        $stats = [
            ['value' => 10, 'suffix' => '', 'label' => 'Tahun melayani', 'description' => 'Sejak 2016 di Semarang'],
            ['value' => 12000, 'suffix' => '+', 'label' => 'Kunjungan pasien', 'description' => 'Facial hingga tindakan laser'],
            ['value' => 6, 'suffix' => '', 'label' => 'Dokter', 'description' => 'Didampingi 14 perawat & terapis'],
            ['value' => 4.9, 'suffix' => '/5', 'label' => 'Rating Google', 'description' => 'Dari 412 ulasan pasien'],
        ];

        foreach ($stats as $i => $stat) {
            Stat::query()->create($stat + ['sort' => $i + 1]);
        }
    }

    protected function seedServices(): void
    {
        if (Service::query()->exists()) {
            return;
        }

        // GANTI: perawatan & harga mulai. price_note dipakai untuk durasi.
        $services = [
            [
                'title' => 'Facial Signature Seruni',
                'icon' => 'flower-2',
                'summary' => 'Pembersihan menyeluruh, ekstraksi lembut, dan masker yang dipilih sesuai kondisi kulit hari itu. Cocok sebagai perawatan rutin bulanan.',
                'features' => ['Analisis kulit singkat', 'Double cleansing & ekstraksi', 'Masker sesuai jenis kulit', 'Pijat wajah relaksasi'],
                'price_from' => 350000, 'price_unit' => '/sesi', 'price_note' => '75 menit',
                'image' => $this->image('images/perawatan-facial.jpg', 'perawatan'),
                'is_featured' => true,
            ],
            [
                'title' => 'Perawatan Jerawat',
                'icon' => 'droplet',
                'summary' => 'Untuk jerawat aktif dan komedo. Dokter menilai penyebabnya dulu, lalu menyusun tindakan dan skincare rumah yang tidak memperparah iritasi.',
                'features' => ['Pemeriksaan dokter', 'Ekstraksi steril', 'Masker penenang', 'Panduan skincare rumah'],
                'price_from' => 450000, 'price_unit' => '/sesi', 'price_note' => '60 menit',
                'image' => $this->image('images/perawatan-jerawat.jpg', 'perawatan'),
            ],
            [
                'title' => 'Chemical Peeling',
                'icon' => 'flask-conical',
                'summary' => 'Eksfoliasi terkontrol dengan larutan khusus untuk membantu meratakan tekstur dan warna kulit. Konsentrasi ditentukan dokter.',
                'features' => ['Tes sensitivitas', 'Konsentrasi bertahap', 'Perawatan pasca-peeling'],
                'price_from' => 550000, 'price_unit' => '/sesi', 'price_note' => '45 menit',
                'image' => $this->image('images/perawatan-peeling.jpg', 'perawatan'),
            ],
            [
                'title' => 'Microneedling',
                'icon' => 'pipette',
                'summary' => 'Tindakan dengan jarum mikro steril untuk membantu memperbaiki tampilan bekas jerawat dan pori. Biasanya dilakukan beberapa sesi.',
                'features' => ['Anestesi topikal', 'Jarum sekali pakai', 'Serum pendamping'],
                'price_from' => 1100000, 'price_unit' => '/sesi', 'price_note' => '60 menit',
                'image' => $this->image('images/perawatan-microneedling.jpg', 'perawatan'),
            ],
            [
                'title' => 'Laser Rejuvenation',
                'icon' => 'zap',
                'summary' => 'Laser energi rendah untuk kulit kusam dan noda, dengan masa pemulihan singkat. Pengaturan alat disesuaikan dengan jenis kulit Anda.',
                'features' => ['Dikerjakan dokter', 'Pelindung mata', 'Pendinginan pasca-tindakan'],
                'price_from' => 1250000, 'price_unit' => '/sesi', 'price_note' => '45 menit',
                'image' => $this->image('images/perawatan-laser.jpg', 'perawatan'),
            ],
            [
                'title' => 'Skin Booster',
                'icon' => 'gem',
                'summary' => 'Injeksi hidrasi untuk kulit yang terasa kering dan kusam. Dilakukan dokter setelah pemeriksaan dan penjelasan risiko.',
                'features' => ['Konsultasi & persetujuan tindakan', 'Anestesi topikal', 'Kontrol 2 minggu'],
                'price_from' => 1800000, 'price_unit' => '/sesi', 'price_note' => '45 menit',
                'image' => $this->image('images/perawatan-booster.jpg', 'perawatan'),
            ],
        ];

        foreach ($services as $i => $service) {
            Service::query()->create($service + ['sort' => $i + 1, 'is_active' => true]);
        }
    }

    protected function seedProcess(): void
    {
        if (ProcessStep::query()->exists()) {
            return;
        }

        $steps = [
            ['title' => 'Reservasi', 'duration' => '± 1 menit', 'description' => 'Pilih perawatan, tanggal, dan jam di situs ini atau lewat WhatsApp. Admin kami mengonfirmasi jadwal Anda.'],
            ['title' => 'Analisis kulit & konsultasi', 'duration' => '20–30 menit', 'description' => 'Dokter memeriksa kondisi kulit, menanyakan riwayat dan skincare yang Anda pakai, lalu menjelaskan pilihan yang masuk akal.'],
            ['title' => 'Rencana & estimasi biaya', 'duration' => 'Sebelum tindakan', 'description' => 'Anda menerima rencana perawatan beserta biayanya. Tindakan hanya dilakukan setelah Anda setuju.'],
            ['title' => 'Perawatan', 'duration' => '45–90 menit', 'description' => 'Dikerjakan di ruang privat dengan alat steril, oleh dokter atau terapis yang sudah dilatih untuk tindakan tersebut.'],
            ['title' => 'Kontrol & perawatan di rumah', 'duration' => '1–2 minggu kemudian', 'description' => 'Panduan skincare tertulis dan jadwal kontrol. Anda bisa bertanya lewat WhatsApp bila ada keluhan setelah tindakan.'],
        ];

        foreach ($steps as $i => $step) {
            ProcessStep::query()->create($step + ['sort' => $i + 1]);
        }
    }

    /**
     * Nama folder galeri => kategori.
     *
     * @return array<string, string>
     */
    protected function galleryCategories(): array
    {
        return [
            'ruang-klinik' => 'Ruang Klinik',
            'perawatan' => 'Perawatan',
            'produk' => 'Produk',
        ];
    }

    /**
     * Nama file => judul, lokasi, tahun.
     *
     * @return array<string, array{0: string, 1: string|null, 2: string|null}>
     */
    protected function galleryMeta(): array
    {
        // GANTI: judul dan keterangan foto asli
        return [
            'ruang-tunggu' => ['Ruang Tunggu', 'Lantai 1', '2025'],
            'ruang-konsultasi' => ['Ruang Konsultasi Dokter', 'Lantai 1', '2025'],
            'ruang-perawatan-privat' => ['Ruang Perawatan Privat', 'Lantai 2', '2025'],
            'persiapan-facial' => ['Persiapan Facial', 'Ruang perawatan', '2025'],
            'alat-laser' => ['Alat Laser', 'Ruang tindakan', '2024'],
            'baki-steril' => ['Baki Alat Steril', 'Ruang tindakan', '2025'],
            'rangkaian-serum' => ['Rangkaian Serum', 'Produk klinik', '2025'],
            'tabir-surya-harian' => ['Tabir Surya Harian', 'Produk klinik', '2025'],
            'rak-produk' => ['Rak Produk', 'Area kasir', '2024'],
        ];
    }

    protected function seedPortfolio(): void
    {
        if (PortfolioItem::query()->exists()) {
            return;
        }

        $categoryLabels = $this->galleryCategories();
        $meta = $this->galleryMeta();

        $folders = collect(File::directories(base_path('assets/gallery')))
            ->sortBy(fn ($dir) => array_search(basename($dir), array_keys($categoryLabels)) === false ? 99 : array_search(basename($dir), array_keys($categoryLabels)))
            ->values()->all();
        $items = [];

        foreach ($folders as $folder) {
            $slug = basename($folder);
            $category = $categoryLabels[$slug] ?? Str::headline($slug);

            foreach (File::files($folder) as $file) {
                if (! in_array(strtolower($file->getExtension()), ['jpg', 'jpeg', 'png', 'webp'])) {
                    continue;
                }

                $name = Str::slug($file->getFilenameWithoutExtension());
                [$title, $location, $year] = $meta[$name] ?? [Str::headline($name), null, null];

                $items[] = [
                    'title' => $title,
                    'category' => $category,
                    'location' => $location,
                    'year' => $year,
                    'source' => 'gallery/'.$slug.'/'.$file->getFilename(),
                ];
            }
        }

        // Selang-seling kategori agar grid "Semua" terasa beragam.
        $items = collect($items)->groupBy('category')
            ->map->values()
            ->pipe(function ($groups) {
                $out = [];
                $max = $groups->max->count();
                for ($i = 0; $i < $max; $i++) {
                    foreach ($groups as $group) {
                        if (isset($group[$i])) {
                            $out[] = $group[$i];
                        }
                    }
                }

                return $out;
            });

        foreach ($items as $i => $item) {
            PortfolioItem::query()->create([
                'title' => $item['title'],
                'category' => $item['category'],
                'location' => $item['location'],
                'year' => $item['year'],
                'image' => $this->image($item['source'], 'galeri'),
                'sort' => $i + 1,
            ]);
        }
    }

    protected function seedTestimonials(): void
    {
        if (Testimonial::query()->exists()) {
            return;
        }

        // GANTI: testimoni asli dari pasien (dengan izin tertulis mereka)
        $items = [
            ['name' => 'Nadia Kusuma', 'role' => 'Pasien, Tembalang', 'project' => 'Perawatan Jerawat', 'quote' => 'Dokternya tidak langsung menyuruh peeling. Saya diminta berhenti dulu dari dua produk yang ternyata bikin iritasi. Penjelasannya sabar dan masuk akal, jadi saya percaya.'],
            ['name' => 'Ratna Dewi', 'role' => 'Pasien, Banyumanik', 'project' => 'Facial Signature Seruni', 'quote' => 'Ruangannya tenang dan privat, terapisnya juga tidak menawarkan produk terus-menerus. Facial bulanan di sini jadi waktu istirahat saya.'],
            ['name' => 'Yoga Pratama', 'role' => 'Pasien, Semarang Barat', 'project' => 'Microneedling', 'quote' => 'Sebelum tindakan saya dijelaskan bahwa bekas jerawat butuh beberapa sesi dan tidak akan hilang total. Justru karena jujur begitu saya jadi lanjut.'],
            ['name' => 'Melati Anggraini', 'role' => 'Pasien, Candisari', 'project' => 'Chemical Peeling', 'quote' => 'Reservasinya gampang, tinggal pilih jam lalu dikonfirmasi lewat WhatsApp. Setelah tindakan ada catatan perawatan di rumah yang jelas.'],
            ['name' => 'Sinta Rahayu', 'role' => 'Pasien, Gajahmungkur', 'project' => 'Skin Booster', 'quote' => 'Saya sempat takut jarum. Dokternya menjelaskan langkah demi langkah dan memberi waktu kalau saya mau berhenti. Kontrol dua minggu kemudian juga tidak dipungut biaya.'],
        ];

        foreach ($items as $i => $item) {
            Testimonial::query()->create($item + ['rating' => 5, 'sort' => $i + 1]);
        }
    }

    protected function seedFaqs(): void
    {
        if (Faq::query()->exists()) {
            return;
        }

        // GANTI: sesuaikan dengan kebijakan klinik
        $faqs = [
            ['Apakah analisis kulit pertama benar-benar gratis?', 'Ya. Analisis kulit dan konsultasi singkat dengan dokter pada kunjungan pertama tidak dipungut biaya, dan Anda tidak wajib mengambil perawatan apa pun setelahnya.'],
            ['Apakah semua tindakan ditangani dokter?', 'Tindakan medis seperti peeling, microneedling, laser, dan injeksi dikerjakan atau diawasi langsung oleh dokter. Facial dikerjakan terapis terlatih dengan arahan dokter.'],
            ['Berapa sesi sampai hasilnya terlihat?', 'Berbeda untuk setiap orang dan setiap keluhan. Dokter akan menjelaskan perkiraan jumlah sesi dan hasil yang realistis saat konsultasi, sebelum Anda memutuskan.'],
            ['Saya sedang hamil atau menyusui, apakah boleh perawatan?', 'Beberapa perawatan seperti facial tertentu masih bisa dilakukan, tetapi sebagian tindakan tidak dianjurkan. Sampaikan kondisi Anda saat reservasi agar dokter bisa menyesuaikan.'],
            ['Bagaimana jika saya ingin mengubah jadwal?', 'Kabari admin lewat WhatsApp paling lambat 3 jam sebelum jadwal. Kami bantu carikan slot pengganti tanpa biaya tambahan.'],
            ['Apakah produk yang dijual di klinik terdaftar BPOM?', 'Ya, semua produk yang kami jual dan gunakan terdaftar di BPOM. Dokter hanya menyarankan produk bila memang dibutuhkan, dan Anda bebas memakai produk lain yang cocok.'], // GANTI bila tidak sesuai
        ];

        foreach ($faqs as $i => [$question, $answer]) {
            Faq::query()->create(['question' => $question, 'answer' => $answer, 'sort' => $i + 1]);
        }
    }
}
