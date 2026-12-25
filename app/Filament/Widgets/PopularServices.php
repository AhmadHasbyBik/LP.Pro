<?php

namespace App\Filament\Widgets;

use App\Models\ContactMessage;
use Filament\Widgets\Widget;

/**
 * Peringkat pilihan yang paling sering ditanyakan lewat formulir (90 hari terakhir).
 */
class PopularServices extends Widget
{
    protected static ?int $sort = 3;

    protected int|string|array $columnSpan = ['default' => 'full', 'lg' => 1];

    protected string $view = 'filament.widgets.popular-services';

    /** @return array<string, mixed> */
    protected function getViewData(): array
    {
        $rows = ContactMessage::query()
            ->whereNotNull('service')->where('service', '!=', '')
            ->where('created_at', '>=', now()->subDays(90))
            ->selectRaw('service, count(*) as total')
            ->groupBy('service')->orderByDesc('total')->orderBy('service')
            ->limit(5)->pluck('total', 'service');

        return ['rows' => $rows, 'max' => max(1, (int) $rows->max())];
    }
}
