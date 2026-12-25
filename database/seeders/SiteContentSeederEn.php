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
 * Konten contoh edisi Inggris (APP_LOCALE=en): Aster Skin Clinic, San Diego, California (fiktif).
 * Klaim medis sengaja hati-hati: tidak ada janji hasil. Sesuaikan dengan izin dan aturan setempat.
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
            'site_name' => 'Aster Skin Clinic',
            'tagline' => 'Healthy skin, calmly cared for.',
            'business_type' => 'Skin care & aesthetic clinic',
            'service_area' => 'San Diego & nearby',
            'founded_year' => '2016',
            'whatsapp' => '',
            'whatsapp_message' => 'Hi Aster Skin Clinic, I would like to ask about a treatment.',
            'email' => 'hello@asterskin.example',
            'notification_email' => 'hello@asterskin.example',
            'phone' => '(619) 555-0116',
            'address' => '1640 Juniper Street, Suite 200',
            'city' => 'San Diego',
            'province' => 'CA',
            'postal_code' => '92101',
            'opening_hours' => 'Mon–Sat 10 AM–8 PM, Sun 10 AM–4 PM',
            'maps_url' => 'https://maps.google.com/?q=Bankers+Hill,+San+Diego,+CA',
            'maps_embed_url' => 'https://www.google.com/maps?q=Bankers%20Hill%2C%20San%20Diego%2C%20CA&z=15&output=embed',
            'latitude' => 32.7295,
            'longitude' => -117.1631,
            'instagram' => 'https://instagram.com/asterskin.example',
            'tiktok' => 'https://tiktok.com/@asterskin.example',
            'youtube' => 'https://youtube.com/@asterskin.example',
            'about_eyebrow' => 'About Aster',
            'about_title' => 'A small clinic that chooses to listen longer.',
            'about_body' => "Two doctors opened Aster Skin Clinic in San Diego in 2016. They wanted skin care to feel like visiting a friend who knows the field, not walking past a product display. Every new patient starts with a skin analysis and a conversation about daily habits, before any treatment.\n\nToday our doctors, nurses, and aestheticians are trained to explain things in plain language: what we’re doing, why, and what you can realistically expect.",
            'about_values' => [
                ['title' => 'Analysis before treatment', 'description' => 'Your plan is based on your skin, not on this month’s promotion.'],
                ['title' => 'Doctor-led care', 'description' => 'Medical treatments are performed or directly supervised by your doctor.'],
                ['title' => 'Prices in writing', 'description' => 'You see the estimate before any treatment. We never push packages.'],
                ['title' => 'Sterile tools, private rooms', 'description' => 'Closed treatment rooms, and single-use tools where a procedure calls for them.'],
            ],
            'cta_title' => 'Healthy skin starts with one conversation.',
            'cta_body' => 'Tell us what’s bothering you. Your first skin analysis with a doctor is free, with no obligation to book a treatment.',
            'cta_button_label' => 'Ask Our Team',
            'footer_note' => 'A skin care and aesthetic clinic in San Diego. Caring for skin calmly and honestly since 2016.',
            'seo_title' => 'Aster Skin Clinic — Skin Care & Aesthetic Clinic in San Diego',
            'seo_description' => 'Doctor-led skin clinic in San Diego. Facials, acne treatment, chemical peels, laser, and skin boosters. Free first skin analysis and easy online booking.',
            'seo_keywords' => 'skin clinic san diego, facial san diego, acne treatment san diego, chemical peel san diego, microneedling san diego',
            'rating_value' => 4.9,
            'rating_count' => 412,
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
            'eyebrow' => 'Skin care clinic · San Diego',
            'title' => 'Healthy skin, calmly cared for.',
            'highlight' => 'calmly cared for.',
            'subtitle' => 'Facial and skin treatments that begin with a doctor’s analysis. An honest plan, a private room, and a time that works for you.',
            'primary_cta_label' => 'Book Now',
            'primary_cta_url' => '#booking',
            'secondary_cta_label' => 'See Treatments',
            'secondary_cta_url' => '#treatments',
            'image_alt' => 'Treatment room with a facial chair, soft lighting, and a shelf of skin care products',
            'trust_value' => '4.9/5',
            'trust_label' => 'from 412 Google reviews',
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
                'value' => 10,
                'suffix' => '',
                'label' => 'Years of care',
                'description' => 'In San Diego since 2016',
            ],
            [
                'value' => 12000,
                'suffix' => '+',
                'label' => 'Patient visits',
                'description' => 'From facials to laser',
            ],
            [
                'value' => 6,
                'suffix' => '',
                'label' => 'Doctors',
                'description' => 'With 14 nurses & aestheticians',
            ],
            [
                'value' => 4.9,
                'suffix' => '/5',
                'label' => 'Google rating',
                'description' => 'From 412 patient reviews',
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
                'title' => 'Aster Signature Facial',
                'icon' => 'flower-2',
                'summary' => 'Deep cleansing, gentle extraction, and a mask chosen for your skin that day. A good monthly routine.',
                'features' => ['Quick skin analysis', 'Double cleanse & extraction', 'Mask for your skin type', 'Relaxing face massage'],
                'price_from' => 145,
                'price_unit' => '/session',
                'price_note' => '75 minutes',
                'image' => $this->image('images/perawatan-facial.jpg', 'perawatan'),
                'is_featured' => true,
            ],
            [
                'title' => 'Acne Treatment',
                'icon' => 'droplet',
                'summary' => 'For active acne and blackheads. The doctor looks for the cause first, then plans treatment and home care that won’t make irritation worse.',
                'features' => ['Doctor’s exam', 'Sterile extraction', 'Calming mask', 'Home care guide'],
                'price_from' => 165,
                'price_unit' => '/session',
                'price_note' => '60 minutes',
                'image' => $this->image('images/perawatan-jerawat.jpg', 'perawatan'),
            ],
            [
                'title' => 'Chemical Peel',
                'icon' => 'flask-conical',
                'summary' => 'Controlled exfoliation that helps even out texture and tone. Your doctor sets the strength.',
                'features' => ['Sensitivity test', 'Gradual strength', 'Aftercare included'],
                'price_from' => 190,
                'price_unit' => '/session',
                'price_note' => '45 minutes',
                'image' => $this->image('images/perawatan-peeling.jpg', 'perawatan'),
            ],
            [
                'title' => 'Microneedling',
                'icon' => 'pipette',
                'summary' => 'Sterile micro-needles help improve the look of acne scars and pores. Usually done over several sessions.',
                'features' => ['Topical numbing', 'Single-use needles', 'Follow-up serum'],
                'price_from' => 320,
                'price_unit' => '/session',
                'price_note' => '60 minutes',
                'image' => $this->image('images/perawatan-microneedling.jpg', 'perawatan'),
            ],
            [
                'title' => 'Laser Rejuvenation',
                'icon' => 'zap',
                'summary' => 'Low-energy laser for dullness and dark spots with short downtime. Settings are matched to your skin type.',
                'features' => ['Performed by a doctor', 'Eye protection', 'Post-treatment cooling'],
                'price_from' => 390,
                'price_unit' => '/session',
                'price_note' => '45 minutes',
                'image' => $this->image('images/perawatan-laser.jpg', 'perawatan'),
            ],
            [
                'title' => 'Skin Booster',
                'icon' => 'gem',
                'summary' => 'Hydrating injections for skin that feels dry and dull, given by a doctor after an exam and a talk about the risks.',
                'features' => ['Consultation & consent', 'Topical numbing', '2-week follow-up'],
                'price_from' => 550,
                'price_unit' => '/session',
                'price_note' => '45 minutes',
                'image' => $this->image('images/perawatan-booster.jpg', 'perawatan'),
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
                'title' => 'Booking',
                'duration' => 'About 1 minute',
                'description' => 'Choose a treatment, date, and time on this site or give us a call. Our front desk confirms your appointment.',
            ],
            [
                'title' => 'Skin analysis & consultation',
                'duration' => '20–30 minutes',
                'description' => 'A doctor examines your skin, asks about your history and the products you use, then explains the options that make sense.',
            ],
            [
                'title' => 'Plan & estimate',
                'duration' => 'Before treatment',
                'description' => 'You get a treatment plan with costs. Nothing starts until you agree.',
            ],
            [
                'title' => 'Treatment',
                'duration' => '45–90 minutes',
                'description' => 'Done in a private room with sterile tools, by a doctor or an aesthetician trained for that treatment.',
            ],
            [
                'title' => 'Follow-up & home care',
                'duration' => '1–2 weeks later',
                'description' => 'A written home care guide and a follow-up visit. Call or email us any time you have a concern after treatment.',
            ],
        ];

        foreach ($items as $i => $item) {
            ProcessStep::query()->create($item + ['sort' => $i + 1]);
        }
    }

    protected function galleryCategories(): array
    {
        return [
            'ruang-klinik' => 'Our Clinic',
            'perawatan' => 'Treatments',
            'produk' => 'Products',
        ];
    }

    protected function galleryMeta(): array
    {
        return [
            'ruang-tunggu' => ['Waiting Room', 'First floor', '2025'],
            'ruang-konsultasi' => ['Consultation Room', 'First floor', '2025'],
            'ruang-perawatan-privat' => ['Private Treatment Room', 'Second floor', '2025'],
            'persiapan-facial' => ['Facial Preparation', 'Treatment room', '2025'],
            'alat-laser' => ['Laser Equipment', 'Procedure room', '2024'],
            'baki-steril' => ['Sterile Tray', 'Procedure room', '2025'],
            'rangkaian-serum' => ['Serum Range', 'Clinic products', '2025'],
            'tabir-surya-harian' => ['Daily Sunscreen', 'Clinic products', '2025'],
            'rak-produk' => ['Product Shelf', 'Front desk', '2024'],
        ];
    }

    protected function seedTestimonials(): void
    {
        if (Testimonial::query()->exists()) {
            return;
        }

        $items = [
            [
                'name' => 'Natalie Quinn',
                'role' => 'Patient, North Park',
                'project' => 'Acne Treatment',
                'quote' => 'The doctor didn’t push a peel right away. I was asked to stop two products that turned out to be irritating my skin. The explanation was patient and made sense, so I trusted it.',
            ],
            [
                'name' => 'Renee Dalton',
                'role' => 'Patient, Mission Hills',
                'project' => 'Aster Signature Facial',
                'quote' => 'The room is quiet and private, and nobody keeps trying to sell me products. My monthly facial here has become my time to rest.',
            ],
            [
                'name' => 'Jordan Pike',
                'role' => 'Patient, Ocean Beach',
                'project' => 'Microneedling',
                'quote' => 'Before treatment I was told that acne scars take several sessions and won’t disappear completely. That honesty is why I went ahead.',
            ],
            [
                'name' => 'Melanie Ashford',
                'role' => 'Patient, Hillcrest',
                'project' => 'Chemical Peel',
                'quote' => 'Booking was easy. I picked a time and they confirmed it the same day. Afterward I got clear notes for caring for my skin at home.',
            ],
            [
                'name' => 'Cynthia Rhodes',
                'role' => 'Patient, La Jolla',
                'project' => 'Skin Booster',
                'quote' => 'I was nervous about needles. The doctor explained each step and gave me time to stop if I wanted. The two-week follow-up was free, too.',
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
            ['Is the first skin analysis really free?', 'Yes. The skin analysis and a short consultation with a doctor on your first visit are free, and you are not obligated to book a treatment afterward.'],
            ['Are all treatments done by a doctor?', 'Medical treatments such as peels, microneedling, laser, and injections are performed or directly supervised by a doctor. Facials are done by trained aestheticians under a doctor’s guidance.'],
            ['How many sessions until I see results?', 'It varies from person to person and from concern to concern. Your doctor will explain the likely number of sessions and realistic results before you decide.'],
            ['I’m pregnant or breastfeeding. Can I still have treatments?', 'Some options, such as certain facials, may still be possible, but others are not recommended. Tell us when you book so the doctor can adjust your plan.'],
            ['What if I need to reschedule?', 'Call or email our front desk at least 3 hours before your appointment. We’ll find you another time at no extra charge.'],
            ['Do I have to buy your products?', 'No. The doctor recommends a product only when you need it, and you are free to keep using others that work for you.'],
        ];

        foreach ($items as $i => $item) {
            Faq::query()->create(['question' => $item[0], 'answer' => $item[1], 'sort' => $i + 1]);
        }
    }
}
