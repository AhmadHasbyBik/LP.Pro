<?php

namespace App\Filament\Concerns;

use UnitEnum;

/**
 * Menerjemahkan label menu dan nama data sesuai bahasa situs (lang/en.json).
 */
trait LabelTerjemahan
{
    public static function getNavigationLabel(): string
    {
        return __(parent::getNavigationLabel());
    }

    public static function getNavigationGroup(): string|UnitEnum|null
    {
        $grup = parent::getNavigationGroup();

        return is_string($grup) ? __($grup) : $grup;
    }

    public static function getModelLabel(): string
    {
        return __(parent::getModelLabel());
    }

    public static function getPluralModelLabel(): string
    {
        return __(parent::getPluralModelLabel());
    }
}
