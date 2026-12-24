<?php

namespace App\Models;

use App\Models\Concerns\HasResponsiveImages;
use App\Models\Concerns\Sortable;
use App\Observers\ContentObserver;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Model;

#[ObservedBy(ContentObserver::class)]
class PortfolioItem extends Model
{
    use HasResponsiveImages, Sortable;

    protected $guarded = ['id'];

    /** @var list<string> */
    protected array $imageFields = ['image'];

    /** @return array<string, string> */
    public static function categoryOptions(): array
    {
        return static::query()->distinct()->orderBy('category')->pluck('category', 'category')->all();
    }
}
