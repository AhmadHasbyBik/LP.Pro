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
                'whatsapp' => Lokal::inggris() ? sprintf('+1 (619) 555-01%02d', 30 + $i * 3) : sprintf('0812 0000 %04d', 1101 + $i * 37),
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
            ['Anindya Putri', 'Perawatan Jerawat', 'Jerawat saya sering muncul di dagu menjelang haid. Sebaiknya konsultasi dulu atau langsung perawatan?', 0, 8, false],
            ['Clara Wijaya', 'Facial Signature Seruni', 'Untuk hari Sabtu sore masih ada jadwal facial? Saya datang berdua dengan ibu.', 0, 7, false],
            ['Tiara Handayani', 'Laser Rejuvenation', 'Setelah laser, berapa lama kulit boleh kena matahari lagi? Saya kerja di lapangan.', 1, 16, false],
            ['Reza Pahlevi', 'Perawatan Jerawat', 'Apakah perawatan jerawat juga cocok untuk pria? Bekasnya cukup banyak di pipi.', 1, 10, true],
            ['Maria Ulfa', 'Chemical Peeling', 'Saya sedang menyusui, apakah chemical peeling aman?', 2, 14, true],
            ['Gita Savitri', 'Facial Signature Seruni', 'Bisa pilih dokter yang sama dengan kunjungan sebelumnya?', 3, 9, true],
            ['Nurul Hidayah', 'Microneedling', 'Berapa kali sesi microneedling yang biasanya disarankan untuk pori besar?', 4, 19, true],
            ['Felicia Tan', 'Perawatan Jerawat', 'Mau ubah jadwal kontrol dari Rabu ke Jumat pagi, apakah bisa?', 5, 11, true],
            ['Ratih Kusuma', 'Skin Booster', 'Acara pernikahan saya dua bulan lagi. Perawatan apa yang disarankan dari sekarang?', 7, 13, true],
            ['Dian Paramita', 'Facial Signature Seruni', 'Terima kasih, pelayanannya ramah. Mau tanya paket untuk 4 kali kunjungan.', 9, 10, true],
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
            ['Anna Pruitt', 'Acne Treatment', 'I keep breaking out along my jawline before my period. Should I book a consultation first or go straight to a treatment?', 0, 8, false],
            ['Claire Winslow', 'Aster Signature Facial', 'Do you still have a facial open on Saturday afternoon? I would be coming with my mother.', 0, 7, false],
            ['Tara Hendrix', 'Laser Rejuvenation', 'How long should I stay out of the sun after a laser session? I work outdoors.', 1, 16, false],
            ['Reid Palmer', 'Acne Treatment', 'Is the acne treatment suitable for men too? I have quite a few marks on my cheeks.', 1, 10, true],
            ['Maria Alvarez', 'Chemical Peel', 'I am breastfeeding. Is a chemical peel safe for me?', 2, 14, true],
            ['Greta Sandler', 'Aster Signature Facial', 'Can I see the same doctor I had on my last visit?', 3, 9, true],
            ['Noelle Hayes', 'Microneedling', 'How many microneedling sessions do you usually suggest for enlarged pores?', 4, 19, true],
            ['Felicia Tan', 'Acne Treatment', 'Could I move my follow-up from Wednesday to Friday morning?', 5, 11, true],
            ['Ruth Kessler', 'Skin Booster', 'My wedding is in two months. What would you recommend starting now?', 7, 13, true],
            ['Diane Parker', 'Aster Signature Facial', 'Thank you, everyone was so kind. Do you offer a package for four visits?', 9, 10, true],
        ];
    }
}
