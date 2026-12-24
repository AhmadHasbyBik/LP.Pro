<?php

namespace App\Models;

use App\Models\Concerns\HasResponsiveImages;
use App\Models\Concerns\Sortable;
use App\Observers\ContentObserver;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Model;

#[ObservedBy(ContentObserver::class)]
class Testimonial extends Model
{
    use HasResponsiveImages, Sortable;

    protected $guarded = ['id'];

    /** @var list<string> */
    protected array $imageFields = ['avatar'];

    protected function casts(): array
    {
        return ['rating' => 'integer'];
    }
}
