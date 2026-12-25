<?php

namespace Database\Seeders;

use App\Models\Faq;
use App\Models\Hero;
use App\Models\ProcessStep;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Models\Stat;
use App\Models\Testimonial;

/**
 * Konten contoh edisi Inggris (APP_LOCALE=en): Rowan Park, Fort Collins, Colorado (fiktif).
 * Spesifikasi rumah dibaca dari pola "Lot … sq ft", "Living … sq ft", "3 bed · 2 bath".
 *
 * GANTI: semua nama, angka, harga, ulasan, dan kontak di bawah adalah contoh dan
 * WAJIB diganti dengan data asli lewat panel admin. Nomor 555-01xx dan domain
 * .example memang sengaja tidak bisa dihubungi.
 */
class SiteContentSeederEn extends SiteContentSeeder
{
    protected function seedSettings(): void
    {
        if (SiteSetting::query()->exists()) {
            return;
        }

        // whatsapp dikosongkan: formulir kontak menjadi jalur utama. Isi bila ingin menampilkan tombol WhatsApp.
        SiteSetting::query()->create([
            'site_name' => 'Rowan Park',
            'tagline' => 'A leafy place to come home to.',
            'business_type' => 'New home community',
            'service_area' => 'Fort Collins, Colorado',
            'founded_year' => '2019',
            'whatsapp' => '',
            'whatsapp_message' => 'Hi Rowan Park, I would like to know about available homes and tours.',
            'email' => 'sales@rowanpark.example',
            'notification_email' => 'sales@rowanpark.example',
            'phone' => '(970) 555-0119',
            'address' => '100 Rowan Park Drive',
            'city' => 'Fort Collins',
            'province' => 'CO',
            'postal_code' => '80526',
            'opening_hours' => 'Daily, 9 AM–5 PM',
            'maps_url' => 'https://maps.google.com/?q=Fort+Collins,+CO',
            'maps_embed_url' => 'https://www.google.com/maps?q=Fort%20Collins%2C%20CO&z=13&output=embed',
            'latitude' => 40.5503,
            'longitude' => -105.1213,
            'instagram' => 'https://instagram.com/rowanpark.example',
            'tiktok' => 'https://tiktok.com/@rowanpark.example',
            'youtube' => 'https://youtube.com/@rowanpark.example',
            'about_eyebrow' => 'About the community',
            'about_title' => 'A green neighborhood at the foot of the mountains, planned to grow with your family.',
            'about_body' => "Rowan Park is a 45-acre community on the west side of Fort Collins, named after the rowan trees that line its main avenue. Since 2019 we have built homes around one idea: wide streets, plenty of trees, and quiet evenings.\n\nA third of the land is set aside for parks, a walking trail, and a lake. Schools, groceries, a hospital, and the interstate are 5 to 15 minutes away, so you stay close to town without giving up the calm at home.",
            'about_values' => [
                ['title' => 'Clear title on every home', 'description' => 'Each lot is individually platted, with title insurance available at closing.'],
                ['title' => 'One main entrance', 'description' => 'A single way in and out, with evening patrols and lighting on every street.'],
                ['title' => 'Planned drainage', 'description' => 'Higher ground, engineered storm drains, and a detention lake at the center.'],
                ['title' => 'Builder warranty', 'description' => 'A one-year workmanship warranty covers leaks and finishes after closing.'],
            ],
            'cta_title' => 'Ready to come home this year?',
            'cta_body' => 'Walk through the model homes and go over your financing with our sales team. Tours are free, seven days a week.',
            'cta_button_label' => 'Book a Tour',
            'footer_note' => 'A 45-acre green community at the foot of the mountains. Building homes with clear title since 2019.',
            'seo_title' => 'Rowan Park — New Homes in Fort Collins from $429,000',
            'seo_description' => 'New one- and two-story homes in Fort Collins, CO from $429,000. Parks, a lake trail, a clubhouse, and one main entrance. Estimate your mortgage payment and book a free tour.',
            'seo_keywords' => 'new homes fort collins, fort collins new construction, homes for sale fort collins, new home community colorado',
            'rating_value' => 4.8,
            'rating_count' => 212,
            'about_image' => $this->image('images/tentang-kami.jpg', 'tentang'),
            'about_image_secondary' => $this->image('images/tentang-detail.jpg', 'tentang'),
            'og_image' => $this->image('images/og-default.jpg', 'seo'),
            'ga4_id' => null,
            'price_range' => '$$',
        ]);
    }

    protected function seedHero(): void
    {
        if (Hero::query()->exists()) {
            return;
        }

        Hero::query()->create([
            'eyebrow' => 'Fort Collins, Colorado',
            'title' => 'A leafy place to come home to.',
            'highlight' => 'home',
            'subtitle' => 'One- and two-story homes in a 45-acre green community, 10 minutes from Old Town. Clear title, one main entrance, and help with financing through closing.',
            'primary_cta_label' => 'Book a Tour',
            'primary_cta_url' => '#contact',
            'secondary_cta_label' => 'See Floor Plans',
            'secondary_cta_url' => '#floor-plans',
            'image_alt' => 'Two-story gabled home with wood accents and mountains behind it',
            'trust_value' => '4.8/5',
            'trust_label' => 'from 212 Google reviews',
            'image' => $this->image('images/hero-utama.jpg', 'hero'),
            'image_secondary' => $this->image('images/hero-detail.jpg', 'hero'),
            'is_active' => true,
        ]);
    }

    protected function seedStats(): void
    {
        if (Stat::query()->exists()) {
            return;
        }

        $items = [
            [
                'value' => 45,
                'suffix' => ' acres',
                'label' => 'Community size',
                'description' => '35% parks and green space',
            ],
            [
                'value' => 420,
                'suffix' => '+',
                'label' => 'Families living here',
                'description' => 'Across 6 completed phases',
            ],
            [
                'value' => 7,
                'suffix' => ' min',
                'label' => 'To the interstate',
                'description' => 'About 60 minutes to Denver',
            ],
            [
                'value' => 4.8,
                'suffix' => '/5',
                'label' => 'Google rating',
                'description' => 'From 212 resident reviews',
            ],
        ];

        foreach ($items as $i => $item) {
            Stat::query()->create($item + ['sort' => $i + 1]);
        }
    }

    protected function seedServices(): void
    {
        if (Service::query()->exists()) {
            return;
        }

        $items = [
            [
                'title' => 'The Linden',
                'icon' => 'house',
                'summary' => 'A compact first home that is easy to look after, great for young couples.',
                'features' => ['Lot 3,600 sq ft', 'Living 1,050 sq ft', '2 bed · 1 bath', '1-car driveway'],
                'price_from' => 429000,
                'price_unit' => null,
                'price_note' => 'base price, closing costs not included',
                'image' => $this->image('images/unit-kenari.jpg', 'unit'),
            ],
            [
                'title' => 'The Oak',
                'icon' => 'key-round',
                'summary' => 'Single-story with a backyard and side driveway. The family room opens to the kitchen and stays bright all day.',
                'features' => ['Lot 4,500 sq ft', 'Living 1,380 sq ft', '3 bed · 2 bath', 'Driveway + backyard', 'Room to add a second story'],
                'price_from' => 518000,
                'price_unit' => null,
                'price_note' => 'base price, closing costs not included',
                'image' => $this->image('images/unit-jati.jpg', 'unit'),
                'is_featured' => true,
            ],
            [
                'title' => 'The Maple',
                'icon' => 'house-plus',
                'summary' => 'Two stories with an upstairs primary suite and a balcony over the neighborhood park.',
                'features' => ['Lot 5,250 sq ft', 'Living 1,950 sq ft', '3 bed · 2 bath', 'Balcony'],
                'price_from' => 645000,
                'price_unit' => null,
                'price_note' => 'base price',
                'image' => $this->image('images/unit-mahoni.jpg', 'unit'),
            ],
            [
                'title' => 'The Rowan',
                'icon' => 'trees',
                'summary' => 'Our largest home, on corner lots, with parking for two cars and an upstairs office.',
                'features' => ['Lot 7,200 sq ft', 'Living 2,740 sq ft', '4 bed · 3 bath', '2-car driveway'],
                'price_from' => 839000,
                'price_unit' => null,
                'price_note' => 'limited release, corner lots',
                'image' => $this->image('images/unit-rasamala.jpg', 'unit'),
            ],
        ];

        foreach ($items as $i => $item) {
            Service::query()->create($item + ['sort' => $i + 1, 'is_active' => true]);
        }
    }

    protected function seedProcess(): void
    {
        if (ProcessStep::query()->exists()) {
            return;
        }

        $items = [
            [
                'title' => 'Tour the model homes',
                'duration' => 'Open daily',
                'description' => 'Stop by the sales office, walk through the model homes, then take a drive around the community with us.',
            ],
            [
                'title' => 'Choose a home & reserve',
                'duration' => '$5,000 deposit',
                'description' => 'Hold the home you want. Your deposit is fully refunded if no lender approves your loan.',
            ],
            [
                'title' => 'Mortgage application',
                'duration' => '2–4 weeks',
                'description' => 'We help you gather documents and apply with several partner lenders, so you can compare rates and terms.',
            ],
            [
                'title' => 'Sign & close',
                'duration' => '1 day',
                'description' => 'Sign with the title company. Every cost is in writing from the start.',
            ],
            [
                'title' => 'Construction & keys',
                'duration' => '1-year warranty',
                'description' => 'Move-in ready homes are yours right after closing. Homes to be built take 8–10 months, with a progress report every month.',
            ],
        ];

        foreach ($items as $i => $item) {
            ProcessStep::query()->create($item + ['sort' => $i + 1]);
        }
    }

    protected function galleryCategories(): array
    {
        return [
            'rumah-contoh' => 'Model Homes',
            'kawasan' => 'Community',
            'fasilitas' => 'Amenities',
            'progres' => 'Construction Progress',
        ];
    }

    protected function galleryMeta(): array
    {
        return [
            'ruang-keluarga-tipe-jati' => ['The Oak Family Room', 'Model home', '2025'],
            'dapur-tipe-mahoni' => ['The Maple Kitchen', 'Model home', '2025'],
            'kamar-utama-tipe-rasamala' => ['The Rowan Primary Suite', 'Model home', '2026'],
            'gerbang-utama' => ['Main Entrance', 'One way in and out', '2024'],
            'boulevard-utama' => ['Rowan Avenue', '40-foot tree-lined avenue', '2024'],
            'cluster-kenari-senja' => ['Linden Court at Dusk', 'Linden Court', '2025'],
            'clubhouse-kolam-renang' => ['Clubhouse & Pool', 'Amenity area', '2025'],
            'taman-bermain' => ['Playground', 'Central park', '2024'],
            'jogging-track-danau' => ['Lake Trail', '3-acre lake', '2024'],
            'pembangunan-cluster-mahoni' => ['Maple Court Construction', 'Maple Court', '2026'],
            'pemasangan-rangka-atap' => ['Roof Framing', 'Rowan Court', '2026'],
            'serah-terima-kunci' => ['Handing Over the Keys', 'Linden Court', '2026'],
        ];
    }

    protected function seedTestimonials(): void
    {
        if (Testimonial::query()->exists()) {
            return;
        }

        $items = [
            [
                'name' => 'Ryan & Anna Keller',
                'role' => 'Linden Court residents since 2024',
                'project' => 'The Linden',
                'quote' => 'Our first home. What helped most was having someone beside us through the whole mortgage process, because we had no idea where to start with the paperwork.',
            ],
            [
                'name' => 'Brian Sutter',
                'role' => 'Oak Court resident',
                'project' => 'The Oak',
                'quote' => 'I can still see the mountains from the porch in the morning. The interstate is close, so I can keep my job in Denver without moving.',
            ],
            [
                'name' => 'Dana Lester',
                'role' => 'Mother of two, Maple Court',
                'project' => 'The Maple',
                'quote' => 'The kids ride their bikes around the neighborhood and I don’t worry, since there is only one way in. In the evening we walk down to the lake.',
            ],
            [
                'name' => 'Howard Greene',
                'role' => 'Bought for his parents',
                'project' => 'The Linden',
                'quote' => 'I bought from out of state and couldn’t visit often. Construction updates arrived every month, with photos.',
            ],
            [
                'name' => 'Yvonne & Eric Marsh',
                'role' => 'Rowan Court residents',
                'project' => 'The Rowan',
                'quote' => 'We closed on schedule, and two small items were fixed right away under warranty. The neighborhood is so green.',
            ],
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

        $items = [
            ['How much do I need for a down payment?', 'It depends on the lender and loan type. Many buyers put down 10–20%, and some programs accept less. Our partner lenders can walk you through the options.'],
            ['What costs are there besides the home price?', 'Expect closing costs such as lender fees, an appraisal, title insurance, and prepaid taxes, plus monthly HOA dues. We give you a written breakdown before you reserve.'],
            ['Can I review the title and plat first?', 'Yes. The recorded plat, HOA documents, and sample contract are available at the sales office, and you are welcome to have an attorney review them.'],
            ['Can I pay cash?', 'Yes. Cash purchases close faster because there is no loan approval step. Ask our sales team about timing and current incentives.'],
            ['How soon can I move in?', 'Move-in ready homes are available right after closing. Homes to be built take 8–10 months, with a progress report every month.'],
            ['What if my mortgage isn’t approved?', 'We help you apply with several lenders. If none of them approves your loan, your deposit is fully refunded under the terms of the reservation agreement.'],
        ];

        foreach ($items as $i => $item) {
            Faq::query()->create(['question' => $item[0], 'answer' => $item[1], 'sort' => $i + 1]);
        }
    }
}
