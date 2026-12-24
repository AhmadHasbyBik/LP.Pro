<?php

namespace App\Models;

use App\Models\Concerns\HasResponsiveImages;
use App\Models\Concerns\Sortable;
use App\Observers\ContentObserver;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Model;

#[ObservedBy(ContentObserver::class)]
class Service extends Model
{
    use HasResponsiveImages, Sortable;

    protected $guarded = ['id'];

    /** @var list<string> */
    protected array $imageFields = ['image'];

    protected function casts(): array
    {
        return ['features' => 'array', 'is_featured' => 'boolean', 'price_from' => 'integer'];
    }

    protected static function booted(): void
    {
        static::saving(function (Service $service) {
            if (blank($service->slug) || $service->isDirty('title')) {
                $base = \Illuminate\Support\Str::slug($service->title);
                $slug = $base;
                $i = 2;
                while (static::query()->where('slug', $slug)->whereKeyNot($service->getKey())->exists()) {
                    $slug = $base.'-'.$i++;
                }
                $service->slug = $slug;
            }
        });
    }
}
