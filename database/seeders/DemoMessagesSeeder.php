<?php

namespace Database\Seeders;

use App\Models\ContactMessage;
use App\Support\Lokal;
use Illuminate\Database\Seeder;

/**
 * GANTI: pesan contoh agar dasbor dan Kotak Masuk terlihat terisi saat demo.
 * Nama, nomor, dan email di sini karangan. Tidak dijalankan di produksi atau bila sudah ada pesan.
 */
class DemoMessagesSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->isProduction() || ContactMessage::query()->exists()) {
            return;
        }

        $messages = Lokal::inggris() ? $this->english() : $this->indonesia();

        foreach ($messages as $i => [$name, $service, $text, $daysAgo, $hour, $read]) {
            $at = now()->subDays($daysAgo)->setTime($hour, ($i * 13) % 60);
            $at = $at->isFuture() ? now()->subMinutes(12 * ($i + 1)) : $at;

            ContactMessage::query()->forceCreate([
                'name' => $name,
                'whatsapp' => Lokal::inggris() ? sprintf('+1 (505) 555-01%02d', 30 + $i * 3) : sprintf('0812 0000 %04d', 1101 + $i * 37),
                'email' => str($name)->slug('.').'@example.com',
                'service' => $service,
                'message' => $text,
                'is_read' => $read,
                'read_at' => $read ? $at->copy()->addHours(2) : null,
                'created_at' => $at,
                'updated_at' => $at,
            ]);
        }
    }

    /**
     * [nama, minat, pesan, berapa hari lalu, jam, sudah dibaca]
     *
     * @return list<array{0: string, 1: string, 2: string, 3: int, 4: int, 5: bool}>
     */
    protected function indonesia(): array
    {
        return [
            ['Dimas Prakoso', 'Desain Interior', 'Halo, saya baru beli apartemen 2 kamar di Dago. Bisa minta estimasi desain interior dan jadwal surveinya?', 0, 8, false],
            ['Laras Wening', 'Renovasi Rumah', 'Dapur rumah kami lembap dan gelap. Kira-kira renovasi dapur 3x4 meter butuh berapa lama?', 0, 7, false],
            ['Hendra Gunawan', 'Desain & Bangun Rumah', 'Punya tanah 180 m² di Cimahi, ingin rumah dua lantai dengan taman dalam. Boleh dijadwalkan konsultasi?', 1, 16, false],
            ['Nabila Azzahra', 'Interior Kafe & Ritel', 'Kami akan buka kafe 60 m² di Braga bulan Maret. Apakah masih ada slot pengerjaan?', 1, 10, true],
            ['Arif Setiadi', 'Gambar Kerja & PBG', 'Butuh gambar kerja lengkap untuk pengajuan PBG rumah tinggal. Dokumen apa saja yang perlu saya siapkan?', 2, 14, true],
            ['Maya Lestari', 'Desain Interior', 'Suka sekali dengan proyek Kamar Utama Setiabudi. Bisa dibuat suasana serupa untuk kamar 4x5 meter?', 3, 9, true],
            ['Yusuf Ramadhan', 'Furnitur Custom', 'Mau pesan rak buku tanam setinggi plafon, lebar 3,2 meter. Apakah bisa kayu jati?', 4, 19, true],
            ['Sekar Ayu', 'Desain Interior', 'Apakah menerima proyek di Jakarta Selatan? Rumah 140 m², hanya lantai satu.', 5, 11, true],
            ['Rudi Hartanto', 'Renovasi Rumah', 'Fasad rumah tahun 90-an ingin dibuat lebih tropis. Mohon info langkah awalnya.', 7, 13, true],
            ['Intan Permata', 'Desain & Bangun Rumah', 'Terima kasih penjelasannya kemarin, RAB-nya sudah kami terima. Kapan bisa lanjut kontrak?', 9, 10, true],
        ];
    }

    /**
     * [nama, minat, pesan, berapa hari lalu, jam, sudah dibaca]
     *
     * @return list<array{0: string, 1: string, 2: string, 3: int, 4: int, 5: bool}>
     */
    protected function english(): array
    {
        return [
            ['Daniel Harper', 'Interior Design', 'Hi, we just bought a two-bedroom condo on the Eastside. Could you give us an interior design estimate and a date for a site visit?', 0, 8, false],
            ['Laura Whitfield', 'Home Remodeling', 'Our kitchen is dark and a little damp. Roughly how long does a 10x13 ft kitchen remodel take?', 0, 7, false],
            ['Henry Caldwell', 'Design & Build Homes', 'We own a quarter-acre lot in Tesuque and want a two-story house with an inner courtyard. Can we book a consultation?', 1, 16, false],
            ['Nadia Brooks', 'Café & Retail Interiors', 'We are opening a 650 sq ft café on the plaza in March. Do you still have room in your schedule?', 1, 10, true],
            ['Arthur Selby', 'Drawings & Permits', 'I need a full drawing set for a residential building permit. Which documents should I have ready?', 2, 14, true],
            ['Maya Lindqvist', 'Interior Design', 'I love your Primary Bedroom, North Hill project. Could you create a similar feel for a 13x16 ft room?', 3, 9, true],
            ['Joseph Romero', 'Custom Furniture', 'I would like a floor-to-ceiling built-in bookcase, about 10 ft wide. Can it be made in white oak?', 4, 19, true],
            ['Serena Ortiz', 'Interior Design', 'Do you take projects in Albuquerque? It is a 1,500 sq ft house, ground floor only.', 5, 11, true],
            ['Rudy Hartman', 'Home Remodeling', 'We want to update the front of our 1990s house with a warmer adobe look. What is the first step?', 7, 13, true],
            ['Irene Porter', 'Design & Build Homes', 'Thanks for walking us through everything yesterday. We have the estimate. When could we sign?', 9, 10, true],
        ];
    }
}
