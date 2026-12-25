<?php

namespace App\Filament\Widgets;

use App\Models\ContactMessage;
use App\Support\Lokal;
use Filament\Widgets\ChartWidget;

/**
 * Jumlah pesan formulir per hari selama 14 hari terakhir.
 */
class MessagesChart extends ChartWidget
{
    protected static ?int $sort = 2;

    protected int|string|array $columnSpan = ['default' => 'full', 'lg' => 2];

    protected ?string $heading = 'Pesan masuk';

    protected ?string $description = '14 hari terakhir';

    protected string $color = 'primary';

    protected ?string $maxHeight = '15rem';

    protected ?string $pollingInterval = null;

    /** @return array<string, int> tanggal (Y-m-d) => jumlah, terlama lebih dulu */
    public static function daily(int $days = 14): array
    {
        $start = now()->startOfDay()->subDays($days - 1);
        $counts = ContactMessage::query()->where('created_at', '>=', $start)->pluck('created_at')
            ->countBy(fn ($date) => $date->format('Y-m-d'));

        return collect(range(0, $days - 1))
            ->mapWithKeys(function (int $i) use ($start, $counts) {
                $key = $start->copy()->addDays($i)->format('Y-m-d');

                return [$key => $counts->get($key, 0)];
            })->all();
    }

    public function getHeading(): string
    {
        return __($this->heading);
    }

    public function getDescription(): string
    {
        return __($this->description);
    }

    protected function getData(): array
    {
        $daily = static::daily();

        return [
            'datasets' => [[
                'label' => __('Pesan'),
                'data' => array_values($daily),
                'fill' => true,
                'cubicInterpolationMode' => 'monotone',
                'borderWidth' => 2,
                'pointRadius' => 3,
            ]],
            'labels' => array_map(fn (string $d) => now()->parse($d)->locale(app()->getLocale())->translatedFormat(Lokal::inggris() ? 'M j' : 'j M'), array_keys($daily)),
        ];
    }

    protected function getOptions(): array
    {
        return [
            'plugins' => ['legend' => ['display' => false]],
            'scales' => [
                'x' => ['grid' => ['display' => false], 'ticks' => ['maxTicksLimit' => 7, 'maxRotation' => 0]],
                'y' => ['beginAtZero' => true, 'suggestedMax' => 4, 'ticks' => ['precision' => 0, 'maxTicksLimit' => 5]],
            ],
        ];
    }

    protected function getType(): string
    {
        return 'line';
    }
}
