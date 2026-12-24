<?php

namespace App\Support;

use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Intervention\Image\Drivers\Gd\Driver as GdDriver;
use Intervention\Image\Drivers\Imagick\Driver as ImagickDriver;
use Intervention\Image\ImageManager;
use Throwable;

/**
 * Mengubah gambar unggahan menjadi WebP dalam beberapa ukuran untuk srcset.
 *
 * File asli tetap di path-nya (diperkecil maks. 2400px agar hemat ruang hosting),
 * turunan WebP disimpan di folder "_webp" di sebelahnya:
 *   layanan/foto.jpg  →  layanan/_webp/foto.webp, foto-480.webp, foto-960.webp, foto-1600.webp
 */
class ResponsiveImage
{
    /** Lebar turunan untuk atribut srcset. */
    public const WIDTHS = [480, 960, 1600];

    public const MAX_WIDTH = 2400;

    public const QUALITY = 80;

    public static function disk(): \Illuminate\Contracts\Filesystem\Filesystem
    {
        return Storage::disk('public');
    }

    protected static function manager(): ImageManager
    {
        return extension_loaded('imagick') && ! extension_loaded('gd')
            ? new ImageManager(new ImagickDriver)
            : new ImageManager(new GdDriver);
    }

    public static function variantPath(string $path, ?int $width = null): string
    {
        $info = pathinfo($path);
        $dir = ($info['dirname'] ?? '.') === '.' ? '' : $info['dirname'].'/';

        return $dir.'_webp/'.$info['filename'].($width ? '-'.$width : '').'.webp';
    }

    /**
     * Buat semua turunan WebP. Aman dipanggil berulang.
     */
    public static function process(?string $path): void
    {
        if (blank($path) || str_starts_with($path, 'http')) {
            return;
        }

        $disk = static::disk();

        if (! $disk->exists($path) || str_ends_with(strtolower($path), '.svg')) {
            return;
        }

        try {
            $absolute = $disk->path($path);
            $manager = static::manager();
            $image = $manager->read($absolute);

            // Perkecil file asli bila terlalu besar.
            if ($image->width() > static::MAX_WIDTH) {
                $image->scaleDown(width: static::MAX_WIDTH);
                $image->save($absolute, quality: 88);
            }

            $disk->makeDirectory(dirname(static::variantPath($path)));

            $image->toWebp(static::QUALITY)->save($disk->path(static::variantPath($path)));

            foreach (static::WIDTHS as $width) {
                if ($width >= $image->width()) {
                    continue;
                }

                $manager->read($absolute)
                    ->scaleDown(width: $width)
                    ->toWebp(static::QUALITY)
                    ->save($disk->path(static::variantPath($path, $width)));
            }
        } catch (Throwable $e) {
            Log::warning('Gagal memproses gambar: '.$path, ['error' => $e->getMessage()]);
        }
    }

    /**
     * Hapus file asli beserta semua turunannya.
     */
    public static function delete(?string $path): void
    {
        if (blank($path) || str_starts_with($path, 'http')) {
            return;
        }

        $disk = static::disk();
        $disk->delete(array_filter([
            $path,
            static::variantPath($path),
            ...array_map(fn (int $w) => static::variantPath($path, $w), static::WIDTHS),
        ]));
    }

    /**
     * Data siap pakai untuk <img>: src, srcset, width, height.
     *
     * @return array{src: string, srcset: string|null, width: int|null, height: int|null, alt: string}|null
     */
    public static function toArray(?string $path, string $alt = ''): ?array
    {
        if (blank($path)) {
            return null;
        }

        if (str_starts_with($path, 'http')) {
            return ['src' => $path, 'srcset' => null, 'width' => null, 'height' => null, 'alt' => $alt];
        }

        $disk = static::disk();
        $main = static::variantPath($path);
        $hasWebp = $disk->exists($main);
        $source = $hasWebp ? $main : $path;

        $width = $height = null;
        if ($disk->exists($source)) {
            $size = @getimagesize($disk->path($source));
            if ($size) {
                [$width, $height] = $size;
            }
        }

        $srcset = [];
        if ($hasWebp) {
            foreach (static::WIDTHS as $w) {
                if ($disk->exists(static::variantPath($path, $w))) {
                    $srcset[] = static::url(static::variantPath($path, $w)).' '.$w.'w';
                }
            }
            if ($width) {
                $srcset[] = static::url($main).' '.$width.'w';
            }
        }

        return [
            'src' => static::url($source),
            'srcset' => $srcset ? implode(', ', $srcset) : null,
            'width' => $width,
            'height' => $height,
            'alt' => $alt,
        ];
    }

    public static function url(string $path): string
    {
        // URL relatif agar tetap benar di domain/subfolder mana pun.
        return '/storage/'.ltrim($path, '/');
    }
}
