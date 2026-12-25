<?php

namespace App\Models;

use App\Models\Concerns\HasResponsiveImages;
use App\Observers\ContentObserver;
use App\Support\Lokal;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Model;

/**
 * Pengaturan situs. Hanya ada satu baris; ambil dengan SiteSetting::current().
 */
#[ObservedBy(ContentObserver::class)]
class SiteSetting extends Model
{
    use HasResponsiveImages;

    protected $guarded = ['id'];

    /** @var list<string> */
    protected array $imageFields = ['logo', 'logo_light', 'about_image', 'about_image_secondary', 'og_image'];

    protected function casts(): array
    {
        return [
            'about_values' => 'array',
            'latitude' => 'float',
            'longitude' => 'float',
            'rating_value' => 'float',
            'rating_count' => 'integer',
        ];
    }

    public static function current(): self
    {
        return static::query()->oldest('id')->first()
            ?? static::query()->create(['site_name' => config('app.name')]);
    }

    /** Nomor WhatsApp format internasional tanpa simbol, mis. 6281234567890. */
    public function whatsappNumber(): ?string
    {
        return static::normalizePhone($this->whatsapp);
    }

    public static function normalizePhone(?string $phone): ?string
    {
        $digits = preg_replace('/\D+/', '', (string) $phone);

        if ($digits === '') {
            return null;
        }

        // Edisi Inggris: nomor 10 digit tanpa kode negara dianggap nomor AS/Kanada.
        if (Lokal::inggris()) {
            return strlen($digits) === 10 && ! str_starts_with(trim((string) $phone), '+') ? '1'.$digits : $digits;
        }

        if (str_starts_with($digits, '0')) {
            $digits = '62'.substr($digits, 1);
        } elseif (str_starts_with($digits, '8')) {
            $digits = '62'.$digits;
        }

        return $digits;
    }

    public function whatsappUrl(?string $message = null): ?string
    {
        $number = $this->whatsappNumber();

        return $number ? 'https://wa.me/'.$number.($message ? '?text='.rawurlencode($message) : '') : null;
    }
}
