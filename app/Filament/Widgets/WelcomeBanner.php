<?php

namespace App\Filament\Widgets;

use App\Filament\Resources\ContactMessages\ContactMessageResource;
use App\Filament\Resources\Heroes\HeroResource;
use App\Filament\Resources\PortfolioItems\PortfolioItemResource;
use App\Models\ContactMessage;
use Filament\Widgets\Widget;

/**
 * Sapaan, kabar pesan baru, dan jalan pintas ke tugas yang paling sering dikerjakan.
 */
class WelcomeBanner extends Widget
{
    protected static ?int $sort = 0;

    protected static bool $isLazy = false;

    protected int|string|array $columnSpan = ['default' => 'full'];

    protected string $view = 'filament.widgets.welcome-banner';

    /** @return array<string, mixed> */
    protected function getViewData(): array
    {
        $now = now('Asia/Jakarta');

        return [
            'greeting' => match (true) {
                $now->hour < 11 => 'Selamat pagi',
                $now->hour < 15 => 'Selamat siang',
                $now->hour < 18 => 'Selamat sore',
                default => 'Selamat malam',
            },
            'name' => auth()->user()?->name,
            'date' => $now->locale('id')->translatedFormat('l, j F Y'),
            'unread' => ContactMessage::unreadCount(),
            'messagesUrl' => ContactMessageResource::getUrl('index'),
            'photoUrl' => PortfolioItemResource::getUrl('create'),
            'heroUrl' => HeroResource::getUrl('index'),
        ];
    }
}
