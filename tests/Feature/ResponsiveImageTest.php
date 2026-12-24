<?php

namespace Tests\Feature;

use App\Models\PortfolioItem;
use App\Support\ResponsiveImage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ResponsiveImageTest extends TestCase
{
    use RefreshDatabase;

    public function test_gambar_dikonversi_ke_webp_berbagai_ukuran_dan_dibersihkan(): void
    {
        Storage::fake('public');
        $path = UploadedFile::fake()->image('dapur.jpg', 2000, 1500)->store('galeri', 'public');

        $item = PortfolioItem::query()->create(['title' => 'Ruang Tunggu', 'category' => 'Ruang Klinik', 'image' => $path]);

        $disk = Storage::disk('public');
        $disk->assertExists(ResponsiveImage::variantPath($path));
        foreach ([480, 960, 1600] as $w) {
            $disk->assertExists(ResponsiveImage::variantPath($path, $w));
        }

        $data = $item->responsiveImage();
        $this->assertStringEndsWith('.webp', $data['src']);
        $this->assertSame(2000, $data['width']);
        $this->assertSame(1500, $data['height']);
        $this->assertStringContainsString('480w', $data['srcset']);

        // Ganti gambar → file lama beserta turunannya dihapus
        $newPath = UploadedFile::fake()->image('baru.png', 800, 600)->store('galeri', 'public');
        $item->update(['image' => $newPath]);
        $disk->assertMissing($path);
        $disk->assertMissing(ResponsiveImage::variantPath($path, 480));
        $disk->assertExists(ResponsiveImage::variantPath($newPath, 480));
        $disk->assertMissing(ResponsiveImage::variantPath($newPath, 960)); // tidak diperbesar

        // Hapus data → semua file ikut terhapus
        $item->delete();
        $disk->assertMissing($newPath);
        $disk->assertMissing(ResponsiveImage::variantPath($newPath));
    }
}
