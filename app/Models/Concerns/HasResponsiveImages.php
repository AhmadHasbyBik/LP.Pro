<?php

namespace App\Models\Concerns;

use App\Support\ResponsiveImage;
use Illuminate\Database\Eloquent\Model;

/**
 * Otomatis membuat turunan WebP saat gambar diunggah/diganti,
 * dan membersihkan file lama saat diganti atau datanya dihapus.
 *
 * Model wajib mendefinisikan: protected array $imageFields = ['image'];
 */
trait HasResponsiveImages
{
    public static function bootHasResponsiveImages(): void
    {
        static::saved(function (Model $model) {
            foreach ($model->imageFields() as $field) {
                if (! $model->wasChanged($field) && ! $model->wasRecentlyCreated) {
                    continue;
                }

                $old = $model->getOriginal($field);
                $new = $model->getAttribute($field);

                if ($model->wasChanged($field) && $old && $old !== $new) {
                    ResponsiveImage::delete($old);
                }

                ResponsiveImage::process($new);
            }
        });

        static::deleted(function (Model $model) {
            foreach ($model->imageFields() as $field) {
                ResponsiveImage::delete($model->getAttribute($field));
            }
        });
    }

    /** @return list<string> */
    public function imageFields(): array
    {
        return property_exists($this, 'imageFields') ? $this->imageFields : ['image'];
    }

    public function responsiveImage(string $field = 'image', ?string $alt = null): ?array
    {
        return ResponsiveImage::toArray($this->getAttribute($field), $alt ?? (string) ($this->title ?? $this->name ?? ''));
    }
}
