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
 * Konten contoh edisi Inggris (APP_LOCALE=en): Lintel Studio, Santa Fe, New Mexico (fiktif).
 * Harga dan satuan memakai dolar AS dan kaki persegi.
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
            'site_name' => 'Lintel Studio',
            'tagline' => 'Calm spaces, built with care.',
            'business_type' => 'Design-build architecture & interiors studio',
            'service_area' => 'Santa Fe & Northern New Mexico',
            'founded_year' => '2017',
            'whatsapp' => '',
            'whatsapp_message' => 'Hi Lintel Studio, I would like to talk about a project.',
            'email' => 'hello@lintelstudio.example',
            'notification_email' => 'hello@lintelstudio.example',
            'phone' => '(505) 555-0117',
            'address' => '214 Canyon Road, Suite 3',
            'city' => 'Santa Fe',
            'province' => 'NM',
            'postal_code' => '87501',
            'opening_hours' => 'Monday–Friday, 9 AM–5 PM',
            'maps_url' => 'https://maps.google.com/?q=Canyon+Road,+Santa+Fe,+NM',
            'maps_embed_url' => 'https://www.google.com/maps?q=Canyon%20Road%2C%20Santa%20Fe%2C%20NM&z=15&output=embed',
            'latitude' => 35.6815,
            'longitude' => -105.9262,
            'instagram' => 'https://instagram.com/lintelstudio.example',
            'pinterest' => 'https://pinterest.com/lintelstudio.example',
            'tiktok' => 'https://tiktok.com/@lintelstudio.example',
            'about_eyebrow' => 'About Lintel',
            'about_title' => 'A lintel holds the opening. Every project we take on starts by listening.',
            'about_body' => "Lintel Studio began in Santa Fe in 2017 at the drafting table of two architects who were tired of seeing homes built carelessly. We believe a good space doesn’t have to be expensive. It has to be designed honestly, priced carefully, and built by people who care.\n\nToday we are a team of 28 architects, interior designers, drafters, and builders under one roof. From the first drawing to the day you get your keys, you talk to one team.",
            'about_values' => [
                ['title' => 'Itemized estimates', 'description' => 'Line-by-line costs from the start. No surprise charges halfway through.'],
                ['title' => 'One team, one point of contact', 'description' => 'Designers, drafters, and builders all work in-house, so nobody passes the buck.'],
                ['title' => 'Weekly progress updates', 'description' => 'Regular photo and video reports by email, even when you’re out of town.'],
                ['title' => '12-month warranty', 'description' => 'Free repairs on structural and finish work after handover.'],
            ],
            'cta_title' => 'Have a space in mind?',
            'cta_body' => 'Tell us what you need. The first consultation is free, with no obligation. We reply the same business day.',
            'cta_button_label' => 'Get a Free Consultation',
            'footer_note' => 'A design-build architecture and interiors studio. Designing and building calm spaces since 2017.',
            'seo_title' => 'Lintel Studio — Architecture & Interior Design in Santa Fe',
            'seo_description' => 'Design-build architecture and interiors studio in Santa Fe, NM. Interior design, new homes, remodels, cafés, and custom furniture with itemized estimates and a 12-month warranty.',
            'seo_keywords' => 'santa fe architect, interior design santa fe, home remodeling santa fe, design build new mexico, custom cabinetry',
            'rating_value' => 4.9,
            'rating_count' => 186,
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
            'eyebrow' => 'Architecture & interiors studio · Santa Fe',
            'title' => 'Calm spaces, built with care.',
            'highlight' => 'Calm',
            'subtitle' => 'We design and build homes, cafés, and workspaces that feel warm to live in. Clear estimates and one team, from the first drawing to the day you get your keys.',
            'primary_cta_label' => 'Book a Consultation',
            'primary_cta_url' => '#contact',
            'secondary_cta_label' => 'See Our Work',
            'secondary_cta_url' => '#work',
            'image_alt' => 'Living room with an arched window and morning light falling across the floor',
            'trust_value' => '4.9/5',
            'trust_label' => 'from 186 Google reviews',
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
                'value' => 9,
                'suffix' => '',
                'label' => 'Years in practice',
                'description' => 'In Santa Fe since 2017',
            ],
            [
                'value' => 240,
                'suffix' => '+',
                'label' => 'Projects completed',
                'description' => 'Homes, cafés, and offices',
            ],
            [
                'value' => 4.9,
                'suffix' => '/5',
                'label' => 'Google rating',
                'description' => 'From 186 client reviews',
            ],
            [
                'value' => 96,
                'suffix' => '%',
                'label' => 'On time',
                'description' => 'Against the contract schedule',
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
                'title' => 'Interior Design',
                'icon' => 'sofa',
                'summary' => 'Layout, materials, and lighting designed around the way you live, not around the latest trend.',
                'features' => ['Concept & mood board', 'Photorealistic 3D views', 'Detailed drawings', 'Itemized estimate'],
                'price_from' => 12,
                'price_unit' => '/sq ft',
                'price_note' => 'design fee',
                'image' => $this->image('images/layanan-interior.jpg', 'layanan'),
                'is_featured' => true,
            ],
            [
                'title' => 'Design & Build Homes',
                'icon' => 'house',
                'summary' => 'From an empty lot to a finished home, handled by one team under one contract.',
                'features' => ['Architectural design', 'Permits handled', 'Daily site supervision'],
                'price_from' => 285,
                'price_unit' => '/sq ft',
                'price_note' => 'standard materials included',
                'image' => $this->image('images/layanan-bangun.jpg', 'layanan'),
            ],
            [
                'title' => 'Home Remodeling',
                'icon' => 'hammer',
                'summary' => 'A cramped kitchen, a damp bathroom, or a tired front: we fix it without the usual headaches.',
                'features' => ['Site & structural check', 'Clear schedule', '12-month warranty'],
                'price_from' => 165,
                'price_unit' => '/sq ft',
                'price_note' => null,
                'image' => $this->image('images/layanan-renovasi.jpg', 'layanan'),
            ],
            [
                'title' => 'Café & Retail Interiors',
                'icon' => 'store',
                'summary' => 'Commercial spaces that photograph well, run smoothly, and bring customers back.',
                'features' => ['Efficient service flow', 'Signage & identity', 'Fast execution'],
                'price_from' => 15,
                'price_unit' => '/sq ft',
                'price_note' => 'design fee',
                'image' => $this->image('images/layanan-komersial.jpg', 'layanan'),
            ],
            [
                'title' => 'Custom Furniture',
                'icon' => 'armchair',
                'summary' => 'Kitchens, closets, and desks sized to your room and made in our own workshop.',
                'features' => ['Premium plywood & laminates', 'Soft-close hardware', 'Clean installation'],
                'price_from' => 420,
                'price_unit' => '/linear ft',
                'price_note' => null,
                'image' => $this->image('images/layanan-furnitur.jpg', 'layanan'),
            ],
            [
                'title' => 'Drawings & Permits',
                'icon' => 'ruler',
                'summary' => 'Already have a contractor you trust? We’ll prepare complete drawings and your permit package.',
                'features' => ['Architectural & structural', 'Building permit package'],
                'price_from' => 4800,
                'price_unit' => '/set',
                'price_note' => null,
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
                'title' => 'Free consultation',
                'duration' => '1 day',
                'description' => 'Tell us about your needs, your routines, and your budget. We’ll map out what’s possible at no cost.',
            ],
            [
                'title' => 'Site visit & concept',
                'duration' => '1–2 weeks',
                'description' => 'We measure the site, check the condition of the building, and prepare a concept and mood board for your approval.',
            ],
            [
                'title' => '3D design & estimate',
                'duration' => '2–3 weeks',
                'description' => 'Realistic 3D views and an itemized estimate. We revise until you’re sure, before a single brick is laid.',
            ],
            [
                'title' => 'Fabrication & construction',
                'duration' => 'Depends on scope',
                'description' => 'Built by our in-house crew with daily supervision and a progress report every week.',
            ],
            [
                'title' => 'Handover & warranty',
                'duration' => '12-month warranty',
                'description' => 'We walk through the finished space together, then hand over the keys. We stay on call throughout the warranty.',
            ],
        ];

        foreach ($items as $i => $item) {
            ProcessStep::query()->create($item + ['sort' => $i + 1]);
        }
    }

    protected function galleryCategories(): array
    {
        return [
            'rumah-tinggal' => 'Homes',
            'komersial' => 'Commercial',
            'renovasi' => 'Remodels',
            'furnitur' => 'Furniture',
        ];
    }

    protected function galleryMeta(): array
    {
        return [
            'rumah-dago-ruang-keluarga' => ['Canyon Road Living Room', 'Canyon Road, Santa Fe', '2025'],
            'rumah-ciumbuleuit-fasad' => ['Tesuque House, Front', 'Tesuque, NM', '2024'],
            'kamar-utama-setiabudi' => ['North Hill Primary Bedroom', 'North Hill, Santa Fe', '2025'],
            'tangga-cahaya-lembang' => ['Stair of Light', 'Galisteo, NM', '2023'],
            'kafe-braga' => ['Plaza Café', 'Downtown, Santa Fe', '2024'],
            'studio-kerja-riau' => ['Railyard Work Studio', 'Railyard, Santa Fe', '2025'],
            'butik-cihapit' => ['Guadalupe Street Boutique', 'Guadalupe St, Santa Fe', '2023'],
            'dapur-antapani' => ['Eastside Open Kitchen', 'Eastside, Santa Fe', '2025'],
            'kamar-mandi-buahbatu' => ['Terrazzo Bathroom', 'Casa Solana, Santa Fe', '2024'],
            'teras-arcamanik' => ['Eldorado Back Patio', 'Eldorado, NM', '2024'],
            'meja-kerja-jati' => ['Solid Teak Desk', 'Lintel workshop', '2025'],
            'kitchen-set-sage' => ['Sage Green Kitchen', 'South Capitol, Santa Fe', '2025'],
        ];
    }

    protected function seedTestimonials(): void
    {
        if (Testimonial::query()->exists()) {
            return;
        }

        $items = [
            [
                'name' => 'Marian Holloway',
                'role' => 'Homeowner, Canyon Road',
                'project' => 'Two-story home interior',
                'quote' => 'What I value most is that the estimate was honest. By handover, the bill matched what we agreed on at the start. The house feels so much more open and bright.',
            ],
            [
                'name' => 'Derek Pruitt',
                'role' => 'Owner, Plaza Café',
                'project' => '1,300 sq ft café interior',
                'quote' => 'Our café was finished five days ahead of schedule, so we opened before the holiday weekend. Plenty of guests come in because they saw photos of the interior online.',
            ],
            [
                'name' => 'Sarah & Ben Ortega',
                'role' => 'Homeowners, Eastside',
                'project' => 'Kitchen & dining remodel',
                'quote' => 'We work in Denver and were hardly ever on site. The weekly photo reports kept us calm. The kitchen is now our favorite place in the house.',
            ],
            [
                'name' => 'Henry Winters',
                'role' => 'Director, partner architecture firm',
                'project' => 'Custom office furniture',
                'quote' => 'The joinery is beautifully clean, on par with high-end furniture shops. The Lintel team also communicated well when dimensions changed.',
            ],
            [
                'name' => 'Laura Pennington',
                'role' => 'Boutique owner, Guadalupe Street',
                'project' => 'Boutique design & build',
                'quote' => 'They listened before they drew anything. The result is a shop that truly feels like me, not a template I’ve seen somewhere else.',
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
            ['Is the first consultation really free?', 'Yes. The first consultation, online or at our Canyon Road studio, is free with no obligation. Fees apply only after you approve a design proposal.'],
            ['How long does design take before construction starts?', 'Usually 3–5 weeks: one to two weeks for the site visit and concept, then two to three weeks for 3D design and the estimate. Smaller projects such as a kitchen can move faster. Permit review time depends on the city or county.'],
            ['Do the prices on this site include materials?', 'Starting prices for design services do not include materials or construction. For design-build homes and remodels, the price per square foot includes standard materials. Your estimate spells out the exact figures.'],
            ['Do you work outside Santa Fe?', 'Yes. We regularly work across Northern New Mexico, including Taos, Los Alamos, and Albuquerque. For other places we can design remotely and discuss construction case by case.'],
            ['How do payments work?', 'You pay in stages tied to progress milestones written into the contract, so you only pay for work you can already see.'],
            ['What does the 12-month warranty cover?', 'It covers structural work, leaks, and finish defects caused by our work. Damage from misuse or natural disasters is not included.'],
        ];

        foreach ($items as $i => $item) {
            Faq::query()->create(['question' => $item[0], 'answer' => $item[1], 'sort' => $i + 1]);
        }
    }
}
