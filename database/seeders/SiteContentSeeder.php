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
 * Konten contoh untuk klien fiktif "Lawang Studio".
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
            'site_name' => 'Lawang Studio',
            'tagline' => 'Ruang yang tenang, dibangun dengan teliti.',
            'business_type' => 'Studio arsitektur & interior desain-bangun',
            'service_area' => 'Bandung Raya & Jabodetabek',
            'founded_year' => '2017',

            // GANTI: kontak (nomor & alamat di bawah fiktif)
            'whatsapp' => '0812 2000 1717',
            'whatsapp_message' => 'Halo Lawang Studio, saya ingin konsultasi tentang rencana proyek saya.',
            'email' => 'halo@lawangstudio.id',
            'notification_email' => 'halo@lawangstudio.id',
            'phone' => '(022) 2050 1717',
            'address' => 'Jl. Ir. H. Juanda No. 128, Dago, Coblong',
            'city' => 'Bandung',
            'province' => 'Jawa Barat',
            'postal_code' => '40135',
            'opening_hours' => 'Senin–Sabtu, 09.00–17.00 WIB',
            'maps_url' => 'https://maps.google.com/?q=Dago,+Bandung',
            'maps_embed_url' => 'https://www.google.com/maps?q=Dago%2C%20Bandung&z=15&output=embed',
            'latitude' => -6.8848,
            'longitude' => 107.6131,

            // GANTI: media sosial
            'instagram' => 'https://instagram.com/lawangstudio',
            'pinterest' => 'https://pinterest.com/lawangstudio',
            'tiktok' => 'https://tiktok.com/@lawangstudio',

            // GANTI: cerita & nilai perusahaan
            'about_eyebrow' => 'Tentang Lawang',
            'about_title' => 'Lawang berarti pintu. Setiap proyek kami dimulai dengan mendengarkan.',
            'about_body' => "Lawang Studio lahir di Bandung pada 2017 dari meja gambar dua arsitek yang lelah melihat rumah dibangun asal jadi. Kami percaya ruang yang baik tidak harus mahal: cukup dirancang jujur, dihitung teliti, dan dikerjakan oleh orang yang peduli.\n\nHari ini kami adalah tim 28 orang (arsitek, desainer interior, drafter, dan tukang) yang bekerja di bawah satu atap. Dari gambar pertama sampai kunci diserahkan, Anda cukup bicara dengan satu tim.",
            'about_image' => $this->image('images/tentang-kami.jpg', 'tentang'),
            'about_image_secondary' => $this->image('images/tentang-detail.jpg', 'tentang'),
            'about_values' => [
                ['title' => 'RAB transparan', 'description' => 'Rincian biaya per item sejak awal. Tidak ada biaya siluman di tengah jalan.'],
                ['title' => 'Satu tim, satu tanggung jawab', 'description' => 'Desainer, drafter, dan tukang in-house, sehingga tidak ada lempar tanggung jawab.'],
                ['title' => 'Progres tiap minggu', 'description' => 'Laporan foto & video rutin lewat WhatsApp, termasuk saat Anda di luar kota.'],
                ['title' => 'Garansi 12 bulan', 'description' => 'Perbaikan tanpa biaya untuk pekerjaan struktur dan finishing setelah serah terima.'],
            ],

            'cta_title' => 'Punya rencana ruang yang ingin diwujudkan?',
            'cta_body' => 'Ceritakan kebutuhan Anda. Konsultasi pertama gratis, tanpa kewajiban apa pun. Kami balas di hari yang sama.',
            'cta_button_label' => 'Konsultasi Gratis via WhatsApp',
            'footer_note' => 'Studio arsitektur & interior desain-bangun. Merancang dan membangun ruang yang tenang sejak 2017.',

            // GANTI: SEO
            'seo_title' => 'Lawang Studio — Arsitek & Desain Interior Bandung',
            'seo_description' => 'Studio arsitektur & interior desain-bangun di Bandung. Desain interior, bangun & renovasi rumah, kafe, dan furnitur custom dengan RAB transparan dan garansi 12 bulan.',
            'seo_keywords' => 'desain interior bandung, arsitek bandung, renovasi rumah bandung, jasa bangun rumah, kitchen set custom',
            'og_image' => $this->image('images/og-default.jpg', 'seo'),
            'ga4_id' => null, // GANTI: isi G-XXXXXXX bila memakai Google Analytics 4
            'price_range' => '$$',
            'rating_value' => 4.9,
            'rating_count' => 186,
        ]);
    }

    protected function seedHero(): void
    {
        if (Hero::query()->exists()) {
            return;
        }

        Hero::query()->create([
            'eyebrow' => 'Studio arsitektur & interior · Bandung',
            'title' => 'Ruang yang tenang, dibangun dengan teliti.',
            'highlight' => 'tenang',
            'subtitle' => 'Kami merancang dan membangun rumah, kafe, dan ruang kerja yang hangat untuk ditinggali. RAB transparan, satu tim dari gambar pertama sampai kunci diserahkan.',
            'primary_cta_label' => 'Jadwalkan Konsultasi',
            'primary_cta_url' => '#kontak',
            'secondary_cta_label' => 'Lihat Karya Kami',
            'secondary_cta_url' => '#portofolio',
            'image' => $this->image('images/hero-utama.jpg', 'hero'),
            'image_secondary' => $this->image('images/hero-detail.jpg', 'hero'),
            'image_alt' => 'Ruang tamu dengan jendela lengkung dan cahaya pagi yang jatuh ke lantai',
            'trust_value' => '4,9/5',
            'trust_label' => 'dari 186 ulasan Google', // GANTI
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
            ['value' => 9, 'suffix' => '', 'label' => 'Tahun berkarya', 'description' => 'Sejak 2017 di Bandung'],
            ['value' => 240, 'suffix' => '+', 'label' => 'Proyek selesai', 'description' => 'Rumah, kafe, dan kantor'],
            ['value' => 4.9, 'suffix' => '/5', 'label' => 'Rating Google', 'description' => 'Dari 186 ulasan klien'],
            ['value' => 96, 'suffix' => '%', 'label' => 'Tepat waktu', 'description' => 'Sesuai jadwal kontrak'],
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

        // GANTI: layanan & harga mulai
        $services = [
            [
                'title' => 'Desain Interior',
                'icon' => 'sofa',
                'summary' => 'Tata ruang, material, dan pencahayaan yang dirancang sesuai cara Anda hidup, bukan sekadar mengikuti tren.',
                'features' => ['Konsep & moodboard', 'Visual 3D fotorealistis', 'Gambar kerja detail', 'RAB per item'],
                'price_from' => 350000, 'price_unit' => '/m²', 'price_note' => 'jasa desain',
                'image' => $this->image('images/layanan-interior.jpg', 'layanan'),
                'is_featured' => true,
            ],
            [
                'title' => 'Desain & Bangun Rumah',
                'icon' => 'house',
                'summary' => 'Dari lahan kosong sampai rumah siap huni, ditangani satu tim dengan satu kontrak.',
                'features' => ['Desain arsitektur', 'Pengurusan PBG', 'Pengawasan harian'],
                'price_from' => 4800000, 'price_unit' => '/m²', 'price_note' => 'termasuk material standar',
                'image' => $this->image('images/layanan-bangun.jpg', 'layanan'),
            ],
            [
                'title' => 'Renovasi Rumah',
                'icon' => 'hammer',
                'summary' => 'Dapur sempit, kamar lembap, atau fasad yang lelah: kami perbaiki tanpa membuat Anda pusing.',
                'features' => ['Survei & cek struktur', 'Jadwal kerja jelas', 'Garansi 12 bulan'],
                'price_from' => 2900000, 'price_unit' => '/m²',
                'image' => $this->image('images/layanan-renovasi.jpg', 'layanan'),
            ],
            [
                'title' => 'Interior Kafe & Ritel',
                'icon' => 'store',
                'summary' => 'Ruang usaha yang fotogenik, efisien untuk operasional, dan membuat pelanggan betah kembali.',
                'features' => ['Alur layanan efisien', 'Signage & identitas ruang', 'Eksekusi cepat'],
                'price_from' => 450000, 'price_unit' => '/m²', 'price_note' => 'jasa desain',
                'image' => $this->image('images/layanan-komersial.jpg', 'layanan'),
            ],
            [
                'title' => 'Furnitur Custom',
                'icon' => 'armchair',
                'summary' => 'Kitchen set, lemari, dan meja kerja yang pas ukuran ruang, dibuat di workshop kami sendiri.',
                'features' => ['Multipleks & HPL premium', 'Engsel soft-close', 'Pasang rapi'],
                'price_from' => 2400000, 'price_unit' => '/m lari',
                'image' => $this->image('images/layanan-furnitur.jpg', 'layanan'),
            ],
            [
                'title' => 'Gambar Kerja & PBG',
                'icon' => 'ruler',
                'summary' => 'Sudah punya tukang langganan? Kami siapkan gambar kerja lengkap dan dokumen perizinan.',
                'features' => ['Gambar arsitektur & struktur', 'Dokumen PBG/SLF'],
                'price_from' => 7500000, 'price_unit' => '/paket',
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
            ['title' => 'Konsultasi gratis', 'duration' => '1 hari', 'description' => 'Ceritakan kebutuhan, gaya hidup, dan anggaran Anda. Kami bantu memetakan apa yang mungkin, tanpa biaya.'],
            ['title' => 'Survei & konsep', 'duration' => '1–2 minggu', 'description' => 'Tim kami mengukur lokasi, mengecek kondisi bangunan, lalu menyusun konsep dan moodboard untuk Anda setujui.'],
            ['title' => 'Desain 3D & RAB', 'duration' => '2–3 minggu', 'description' => 'Visual 3D yang realistis dan RAB rinci per item. Revisi sampai Anda yakin sebelum satu bata pun dipasang.'],
            ['title' => 'Produksi & pembangunan', 'duration' => 'Sesuai skala proyek', 'description' => 'Pengerjaan oleh tukang in-house dengan pengawasan harian dan laporan progres setiap minggu.'],
            ['title' => 'Serah terima & garansi', 'duration' => 'Garansi 12 bulan', 'description' => 'Pemeriksaan akhir bersama, lalu kunci diserahkan. Kami tetap mendampingi selama masa garansi.'],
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
            'rumah-tinggal' => 'Rumah Tinggal',
            'komersial' => 'Komersial',
            'renovasi' => 'Renovasi',
            'furnitur' => 'Furnitur',
        ];
    }

    /**
     * Nama file => judul, lokasi, tahun.
     *
     * @return array<string, array{0: string, 1: string|null, 2: string|null}>
     */
    protected function galleryMeta(): array
    {
        // GANTI: judul, lokasi, dan tahun proyek asli
        return [
            'rumah-dago-ruang-keluarga' => ['Ruang Keluarga Rumah Dago', 'Dago, Bandung', '2025'],
            'rumah-ciumbuleuit-fasad' => ['Fasad Rumah Ciumbuleuit', 'Ciumbuleuit, Bandung', '2024'],
            'kamar-utama-setiabudi' => ['Kamar Utama Setiabudi', 'Setiabudi, Bandung', '2025'],
            'tangga-cahaya-lembang' => ['Tangga Cahaya Lembang', 'Lembang, Bandung Barat', '2023'],
            'kafe-braga' => ['Kafe Senja Braga', 'Braga, Bandung', '2024'],
            'studio-kerja-riau' => ['Studio Kerja Jl. Riau', 'Citarum, Bandung', '2025'],
            'butik-cihapit' => ['Butik Cihapit', 'Cihapit, Bandung', '2023'],
            'dapur-antapani' => ['Dapur Terbuka Antapani', 'Antapani, Bandung', '2025'],
            'kamar-mandi-buahbatu' => ['Kamar Mandi Terrazzo', 'Buahbatu, Bandung', '2024'],
            'teras-arcamanik' => ['Teras Belakang Arcamanik', 'Arcamanik, Bandung', '2024'],
            'meja-kerja-jati' => ['Meja Kerja Jati Solid', 'Workshop Lawang', '2025'],
            'kitchen-set-sage' => ['Kitchen Set Hijau Sage', 'Sukajadi, Bandung', '2025'],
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

        // GANTI: testimoni asli dari klien (dengan izin mereka)
        $items = [
            ['name' => 'Rina Maharani', 'role' => 'Pemilik rumah, Dago', 'project' => 'Interior rumah 2 lantai', 'quote' => 'Yang paling saya hargai: RAB-nya jujur. Sampai serah terima, tagihannya sama persis dengan yang disepakati di awal. Rumahnya sekarang terasa jauh lebih lapang dan terang.'],
            ['name' => 'Dimas Prasetyo', 'role' => 'Pemilik Kafe Senja, Braga', 'project' => 'Interior kafe 120 m²', 'quote' => 'Kafe kami selesai 5 hari lebih cepat dari jadwal, jadi bisa buka sebelum libur panjang. Banyak tamu datang karena foto interiornya ramai di Instagram.'],
            ['name' => 'Sari & Bayu', 'role' => 'Pasangan muda, Antapani', 'project' => 'Renovasi dapur & ruang makan', 'quote' => 'Kami kerja di Jakarta, jadi hampir tidak pernah ke lokasi. Laporan foto tiap minggu bikin tenang. Dapurnya sekarang jadi tempat favorit di rumah.'],
            ['name' => 'Hendra Wijaya', 'role' => 'Direktur, studio arsitek rekanan', 'project' => 'Furnitur custom kantor', 'quote' => 'Detail sambungan kayunya rapi sekali, setara workshop furnitur premium. Tim Lawang juga sangat komunikatif saat ada perubahan ukuran.'],
            ['name' => 'Laras Putri', 'role' => 'Pemilik butik, Cihapit', 'project' => 'Desain & bangun butik', 'quote' => 'Mereka mendengarkan dulu sebelum menggambar. Hasilnya butik yang benar-benar terasa "saya", bukan template yang sering saya lihat di tempat lain.', 'rating' => 5],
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

        // GANTI: sesuaikan dengan kebijakan usaha
        $faqs = [
            ['Apakah konsultasi pertama benar-benar gratis?', 'Ya. Konsultasi awal (online atau di studio kami di Dago) gratis dan tanpa kewajiban. Biaya baru berlaku setelah Anda menyetujui penawaran desain.'],
            ['Berapa lama proses desain sampai pembangunan dimulai?', 'Umumnya 3–5 minggu: survei dan konsep 1–2 minggu, lalu desain 3D dan RAB 2–3 minggu. Untuk proyek kecil seperti kitchen set bisa lebih cepat.'],
            ['Apakah harga di situs sudah termasuk material?', 'Harga "mulai dari" untuk jasa desain belum termasuk material dan pembangunan. Untuk desain & bangun dan renovasi, harga per m² sudah termasuk material standar. Rincian pastinya tertulis di RAB.'],
            ['Apakah melayani proyek di luar Bandung?', 'Ya. Kami rutin menangani proyek di Bandung Raya dan Jabodetabek. Untuk kota lain, desain bisa dikerjakan jarak jauh dan pembangunan kami diskusikan per proyek.'],
            ['Bagaimana sistem pembayarannya?', 'Pembayaran bertahap sesuai progres pekerjaan yang tertulis di kontrak, sehingga Anda hanya membayar untuk pekerjaan yang sudah terlihat.'],
            ['Apa saja yang dicakup garansi 12 bulan?', 'Garansi mencakup pekerjaan struktur, kebocoran, dan finishing akibat pengerjaan. Kerusakan karena pemakaian tidak wajar atau bencana alam tidak termasuk.'],
        ];

        foreach ($faqs as $i => [$question, $answer]) {
            Faq::query()->create(['question' => $question, 'answer' => $answer, 'sort' => $i + 1]);
        }
    }
}
