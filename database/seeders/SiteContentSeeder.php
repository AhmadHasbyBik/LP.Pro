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
 * Konten contoh untuk pengembang perumahan fiktif "Taman Rasamala".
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
            'site_name' => 'Taman Rasamala',
            'tagline' => 'Rumah teduh untuk pulang setiap hari.',
            'business_type' => 'Perumahan & pengembang properti',
            'service_area' => 'Ciomas, Kabupaten Bogor',
            'founded_year' => '2019',

            // GANTI: kontak (nomor & alamat di bawah fiktif)
            'whatsapp' => '0812 3000 1919',
            'whatsapp_message' => 'Halo Taman Rasamala, saya ingin info unit dan jadwal survei.',
            'email' => 'pemasaran@tamanrasamala.id',
            'notification_email' => 'pemasaran@tamanrasamala.id',
            'phone' => '(0251) 830 1919',
            'address' => 'Jl. Raya Rasamala No. 1, Ciomas',
            'city' => 'Bogor',
            'province' => 'Jawa Barat',
            'postal_code' => '16610',
            'opening_hours' => 'Setiap hari, 08.00–17.00 WIB',
            'maps_url' => 'https://maps.google.com/?q=Ciomas,+Bogor',
            'maps_embed_url' => 'https://www.google.com/maps?q=Ciomas%2C%20Bogor&z=14&output=embed',
            'latitude' => -6.6063,
            'longitude' => 106.7637,

            // GANTI: media sosial
            'instagram' => 'https://instagram.com/tamanrasamala',
            'tiktok' => 'https://tiktok.com/@tamanrasamala',
            'youtube' => 'https://youtube.com/@tamanrasamala',

            // GANTI: cerita & keunggulan kawasan
            'about_eyebrow' => 'Tentang kawasan',
            'about_title' => 'Perumahan hijau di kaki Gunung Salak, dirancang untuk tumbuh bersama keluarga.',
            'about_body' => "Taman Rasamala adalah kawasan hunian 18 hektare di Ciomas, Bogor, yang dinamai dari pohon rasamala yang tumbuh tinggi di lereng Gunung Salak. Sejak 2019 kami membangun rumah dengan satu prinsip: jalan yang lebar, pepohonan yang rapat, dan udara yang tetap sejuk sampai sore.\n\nSepertiga lahan kami sisihkan untuk taman, jogging track, dan danau resapan. Sekolah, pasar, rumah sakit, dan gerbang tol bisa dicapai dalam 5–15 menit, sehingga Anda tetap dekat ke kota tanpa kehilangan suasana tenang di rumah.",
            'about_image' => $this->image('images/tentang-kami.jpg', 'tentang'),
            'about_image_secondary' => $this->image('images/tentang-detail.jpg', 'tentang'),
            'about_values' => [
                ['title' => 'SHM per unit', 'description' => 'Sertifikat Hak Milik sudah dipecah per kavling dan bisa dicek di BPN sebelum akad.'],
                ['title' => 'One gate system', 'description' => 'Satu pintu masuk dengan petugas keamanan 24 jam dan CCTV di setiap cluster.'],
                ['title' => 'Bebas banjir', 'description' => 'Kontur lahan tinggi, saluran air terencana, dan danau resapan di tengah kawasan.'],
                ['title' => 'Garansi bangunan', 'description' => 'Perbaikan tanpa biaya untuk kebocoran dan finishing selama 100 hari setelah serah terima.'],
            ],

            'cta_title' => 'Siap pulang ke rumah baru tahun ini?',
            'cta_body' => 'Lihat rumah contohnya langsung dan hitung KPR bersama marketing kami. Survei gratis, termasuk antar-jemput dari Stasiun Bogor.',
            'cta_button_label' => 'Jadwalkan Survei via WhatsApp',
            'footer_note' => 'Kawasan hunian hijau 18 hektare di kaki Gunung Salak. Dibangun dengan sertifikat SHM sejak 2019.',

            // GANTI: SEO
            'seo_title' => 'Taman Rasamala — Perumahan Asri di Bogor, Mulai Rp489 Juta',
            'seo_description' => 'Perumahan hijau di Ciomas, Bogor. Rumah 1 & 2 lantai mulai Rp489 juta, SHM, one gate system, bebas banjir. Hitung simulasi KPR dan jadwalkan survei gratis.',
            'seo_keywords' => 'perumahan bogor, rumah dijual bogor, perumahan ciomas, rumah KPR bogor, cluster bogor, rumah subsidi bogor',
            'og_image' => $this->image('images/og-default.jpg', 'seo'),
            'ga4_id' => null, // GANTI: isi G-XXXXXXX bila memakai Google Analytics 4
            'price_range' => '$$',
            'rating_value' => 4.8,
            'rating_count' => 212,
        ]);
    }

    protected function seedHero(): void
    {
        if (Hero::query()->exists()) {
            return;
        }

        Hero::query()->create([
            'eyebrow' => 'Ciomas, Kabupaten Bogor',
            'title' => 'Rumah teduh untuk pulang setiap hari.',
            'highlight' => 'pulang',
            'subtitle' => 'Rumah 1 dan 2 lantai di kawasan hijau 18 hektare, 10 menit dari pusat Kota Bogor. SHM, one gate system, dan KPR dibantu sampai akad.',
            'primary_cta_label' => 'Jadwalkan Survei',
            'primary_cta_url' => '#kontak',
            'secondary_cta_label' => 'Lihat Tipe Unit',
            'secondary_cta_url' => '#tipe-unit',
            'image' => $this->image('images/hero-utama.jpg', 'hero'),
            'image_secondary' => $this->image('images/hero-detail.jpg', 'hero'),
            'image_alt' => 'Rumah dua lantai beratap pelana dengan aksen kayu, berlatar Gunung Salak',
            'trust_value' => '4,8/5',
            'trust_label' => 'dari 212 ulasan Google', // GANTI
            'is_active' => true,
        ]);
    }

    protected function seedStats(): void
    {
        if (Stat::query()->exists()) {
            return;
        }

        // GANTI: angka kawasan asli
        $stats = [
            ['value' => 18, 'suffix' => ' ha', 'label' => 'Luas kawasan', 'description' => '35% untuk taman & ruang hijau'],
            ['value' => 420, 'suffix' => '+', 'label' => 'Keluarga tinggal', 'description' => 'Di 6 cluster yang sudah huni'],
            ['value' => 7, 'suffix' => ' mnt', 'label' => 'Ke gerbang tol', 'description' => 'Ke Jakarta ±60 menit'],
            ['value' => 4.8, 'suffix' => '/5', 'label' => 'Rating Google', 'description' => 'Dari 212 ulasan penghuni'],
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

        // GANTI: tipe unit & harga mulai.
        // Satuan kosong = harga per unit (ikut simulasi KPR); isi "/m²" untuk kavling.
        $services = [
            [
                'title' => 'Tipe Kenari 36/72',
                'icon' => 'house',
                'summary' => 'Rumah pertama yang ringkas dan mudah dirawat, cocok untuk pasangan muda.',
                'features' => ['LT 72 m²', 'LB 36 m²', '2 KT · 1 KM', 'Carport 1 mobil'],
                'price_from' => 489000000, 'price_unit' => null, 'price_note' => 'harga cash keras, belum termasuk biaya KPR',
                'image' => $this->image('images/unit-kenari.jpg', 'unit'),
            ],
            [
                'title' => 'Tipe Jati 45/90',
                'icon' => 'key-round',
                'summary' => 'Satu lantai dengan halaman belakang dan carport samping. Ruang keluarga menyatu dengan dapur, terang sepanjang hari.',
                'features' => ['LT 90 m²', 'LB 45 m²', '2 KT · 1 KM', 'Carport + taman belakang', 'Bisa tumbuh 2 lantai'],
                'price_from' => 649000000, 'price_unit' => null, 'price_note' => 'harga cash keras, belum termasuk biaya KPR',
                'image' => $this->image('images/unit-jati.jpg', 'unit'),
                'is_featured' => true,
            ],
            [
                'title' => 'Tipe Mahoni 70/105',
                'icon' => 'house-plus',
                'summary' => 'Dua lantai dengan kamar utama di atas dan balkon menghadap taman cluster.',
                'features' => ['LT 105 m²', 'LB 70 m²', '3 KT · 2 KM', 'Balkon'],
                'price_from' => 925000000, 'price_unit' => null, 'price_note' => 'harga cash keras',
                'image' => $this->image('images/unit-mahoni.jpg', 'unit'),
            ],
            [
                'title' => 'Tipe Rasamala 110/144',
                'icon' => 'trees',
                'summary' => 'Hunian terluas di posisi hook, dengan carport dua mobil dan ruang kerja di lantai atas.',
                'features' => ['LT 144 m²', 'LB 110 m²', '4 KT · 3 KM', 'Carport 2 mobil'],
                'price_from' => 1390000000, 'price_unit' => null, 'price_note' => 'unit terbatas, posisi hook',
                'image' => $this->image('images/unit-rasamala.jpg', 'unit'),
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
            ['title' => 'Survei & lihat rumah contoh', 'duration' => 'Setiap hari', 'description' => 'Datang ke kantor pemasaran, lihat rumah contoh, lalu keliling kawasan dengan mobil kami. Gratis antar-jemput dari Stasiun Bogor.'],
            ['title' => 'Pilih unit & booking fee', 'duration' => 'Rp5 juta', 'description' => 'Kunci unit pilihan Anda. Booking fee dikembalikan penuh bila pengajuan KPR tidak disetujui bank.'],
            ['title' => 'Pengajuan KPR', 'duration' => '1–3 minggu', 'description' => 'Kami bantu siapkan berkas dan ajukan ke beberapa bank rekanan sekaligus, supaya Anda dapat bunga dan tenor terbaik.'],
            ['title' => 'Akad kredit & PPJB', 'duration' => '1 hari', 'description' => 'Tanda tangan di hadapan notaris dan pihak bank. Semua biaya sudah tertulis di rincian sejak awal.'],
            ['title' => 'Pembangunan & serah terima kunci', 'duration' => 'Garansi 100 hari', 'description' => 'Unit ready stock bisa langsung dihuni; unit indent selesai 8–10 bulan dengan laporan progres tiap bulan.'],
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
            'rumah-contoh' => 'Rumah Contoh',
            'kawasan' => 'Kawasan',
            'fasilitas' => 'Fasilitas',
            'progres' => 'Progres Pembangunan',
        ];
    }

    /**
     * Nama file => judul, lokasi, tahun.
     *
     * @return array<string, array{0: string, 1: string|null, 2: string|null}>
     */
    protected function galleryMeta(): array
    {
        // GANTI: judul, lokasi, dan tahun foto asli
        return [
            'ruang-keluarga-tipe-jati' => ['Ruang Keluarga Tipe Jati', 'Rumah contoh, Cluster Jati', '2025'],
            'dapur-tipe-mahoni' => ['Dapur Tipe Mahoni', 'Rumah contoh, Cluster Mahoni', '2025'],
            'kamar-utama-tipe-rasamala' => ['Kamar Utama Tipe Rasamala', 'Rumah contoh, Cluster Rasamala', '2026'],
            'gerbang-utama' => ['Gerbang Utama', 'One gate system 24 jam', '2024'],
            'boulevard-utama' => ['Boulevard Utama', 'Jalan utama 12 meter', '2024'],
            'cluster-kenari-senja' => ['Cluster Kenari Saat Senja', 'Cluster Kenari', '2025'],
            'clubhouse-kolam-renang' => ['Clubhouse & Kolam Renang', 'Area fasilitas', '2025'],
            'taman-bermain' => ['Taman Bermain Anak', 'Taman tengah', '2024'],
            'jogging-track-danau' => ['Jogging Track & Danau', 'Danau resapan 1,2 ha', '2024'],
            'pembangunan-cluster-mahoni' => ['Pembangunan Cluster Mahoni', 'Cluster Mahoni', '2026'],
            'pemasangan-rangka-atap' => ['Pemasangan Rangka Atap', 'Cluster Rasamala', '2026'],
            'serah-terima-kunci' => ['Serah Terima Kunci', 'Cluster Kenari', '2026'],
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

        // GANTI: testimoni asli dari penghuni (dengan izin mereka)
        $items = [
            ['name' => 'Rizky & Anisa', 'role' => 'Penghuni Cluster Kenari sejak 2024', 'project' => 'Tipe Kenari 36/72', 'quote' => 'Rumah pertama kami. Yang paling membantu: marketing-nya mendampingi pengajuan KPR sampai akad, jadi kami yang awam tidak bingung soal berkas.'],
            ['name' => 'Bambang Sutrisno', 'role' => 'Penghuni Cluster Jati', 'project' => 'Tipe Jati 45/90', 'quote' => 'Pagi masih bisa lihat Gunung Salak dari teras. Jalan ke tol cepat, jadi saya tetap bisa kerja di Jakarta tanpa harus kos.'],
            ['name' => 'Dewi Lestari', 'role' => 'Ibu dua anak, Cluster Mahoni', 'project' => 'Tipe Mahoni 70/105', 'quote' => 'Anak-anak main sepeda di dalam cluster dengan tenang karena satu pintu masuk. Sore hari kami jalan-jalan ke danau.'],
            ['name' => 'Hendra Gunawan', 'role' => 'Pembeli untuk orang tua', 'project' => 'Tipe Kenari 36/72', 'quote' => 'Saya beli dari Surabaya tanpa sempat datang berkali-kali. Laporan progres pembangunan dikirim tiap bulan lengkap dengan foto.'],
            ['name' => 'Yuni & Arif', 'role' => 'Penghuni Cluster Rasamala', 'project' => 'Tipe Rasamala 110/144', 'quote' => 'Serah terima tepat jadwal dan ada dua catatan kecil yang langsung diperbaiki di masa garansi. Lingkungannya hijau sekali.'],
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

        // GANTI: sesuaikan dengan kebijakan pemasaran
        $faqs = [
            ['Berapa uang muka (DP) minimal untuk KPR?', 'DP mulai 10% dari harga unit, tergantung bank dan profil penghasilan. Untuk promo tertentu kami bisa bantu cicil DP hingga 12 kali tanpa bunga.'],
            ['Apa saja biaya selain harga rumah?', 'Biaya KPR (provisi, appraisal, asuransi), notaris/akta, dan BPHTB. Kami berikan rincian tertulis sebelum booking, sehingga tidak ada biaya mendadak saat akad.'],
            ['Sertifikatnya apa? Bisa dicek dulu?', 'Semua unit bersertifikat SHM yang sudah dipecah per kavling. Salinan sertifikat dan PBG bisa Anda lihat di kantor pemasaran dan dicek ke BPN.'],
            ['Apakah bisa beli secara tunai bertahap?', 'Bisa. Tersedia skema tunai keras dan tunai bertahap 12–24 kali. Detail dan potongan harga untuk masing-masing skema kami jelaskan saat survei.'],
            ['Berapa lama sampai rumah bisa dihuni?', 'Unit ready stock bisa langsung dihuni setelah akad. Unit indent selesai dibangun 8–10 bulan setelah akad, dengan laporan progres tiap bulan.'],
            ['Bagaimana kalau KPR saya tidak disetujui?', 'Kami ajukan ke beberapa bank sekaligus untuk memperbesar peluang. Jika semuanya menolak, booking fee dikembalikan penuh sesuai ketentuan di formulir pemesanan.'],
        ];

        foreach ($faqs as $i => [$question, $answer]) {
            Faq::query()->create(['question' => $question, 'answer' => $answer, 'sort' => $i + 1]);
        }
    }
}
