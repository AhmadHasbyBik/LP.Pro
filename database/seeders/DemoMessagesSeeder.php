<?php

namespace Database\Seeders;

use App\Models\ContactMessage;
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

        // [nama, minat, pesan, berapa hari lalu, jam, sudah dibaca]
        $messages = [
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

        foreach ($messages as $i => [$name, $service, $text, $daysAgo, $hour, $read]) {
            $at = now()->subDays($daysAgo)->setTime($hour, ($i * 13) % 60);
            $at = $at->isFuture() ? now()->subMinutes(12 * ($i + 1)) : $at;

            ContactMessage::query()->forceCreate([
                'name' => $name,
                'whatsapp' => sprintf('0812 0000 %04d', 1101 + $i * 37),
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
}
