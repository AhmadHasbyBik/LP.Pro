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
            ['Bayu Saputra', 'Tipe Jati 45/90', 'Tipe Jati masih tersedia yang hadap timur? Saya ingin survei hari Sabtu bersama istri.', 0, 8, false],
            ['Rina Marlina', 'Tipe Kenari 36/72', 'Untuk KPR DP 10%, kira-kira cicilannya berapa kalau tenor 20 tahun?', 0, 7, false],
            ['Agus Wijaya', 'Tipe Mahoni 70/105', 'Apakah harga sudah termasuk biaya balik nama dan BPHTB?', 1, 16, false],
            ['Dewi Anggraini', 'Tipe Jati 45/90', 'Saya karyawan kontrak, apakah tetap bisa mengajukan KPR lewat bank rekanan?', 1, 10, true],
            ['Fajar Nugroho', 'Tipe Rasamala 110/144', 'Mohon kirimkan denah dan daftar spesifikasi tipe Rasamala. Terima kasih.', 2, 14, true],
            ['Siska Amelia', 'Tipe Jati 45/90', 'Lokasinya berapa menit dari stasiun terdekat? Saya kerja di Jakarta.', 3, 9, true],
            ['Hadi Kurniawan', 'Tipe Kenari 36/72', 'Boleh minta info promo akhir tahun untuk tipe Kenari?', 4, 19, true],
            ['Putri Maharani', 'Tipe Mahoni 70/105', 'Apakah boleh menambah lantai dua setelah serah terima?', 5, 11, true],
            ['Eko Prasetyo', 'Tipe Jati 45/90', 'Kami sudah survei minggu lalu dan cocok. Langkah booking-nya bagaimana?', 7, 13, true],
            ['Lia Kartika', 'Tipe Kenari 36/72', 'Apakah di dalam kawasan sudah ada sekolah atau tempat penitipan anak?', 9, 10, true],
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
