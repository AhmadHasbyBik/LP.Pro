<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Builder;

/**
 * Kolom "sort" (urutan) & "is_active" (tampil/sembunyi).
 */
trait Sortable
{
    public static function bootSortable(): void
    {
        static::creating(function ($model) {
            if (blank($model->sort)) {
                $model->sort = (int) static::query()->max('sort') + 1;
            }
        });
    }

    public function initializeSortable(): void
    {
        $this->mergeCasts(['is_active' => 'boolean', 'sort' => 'integer']);
    }

    /** Hanya yang tampil, sesuai urutan. */
    public function scopeVisible(Builder $query): Builder
    {
        return $query->where('is_active', true)->orderBy('sort')->orderBy('id');
    }
}
