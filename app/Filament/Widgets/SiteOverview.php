<?php

namespace App\Filament\Widgets;

use App\Filament\Resources\ContactMessages\ContactMessageResource;
use App\Filament\Resources\PortfolioItems\PortfolioItemResource;
use App\Filament\Resources\Services\ServiceResource;
use App\Filament\Resources\Testimonials\TestimonialResource;
use App\Models\ContactMessage;
use App\Models\PortfolioItem;
use App\Models\Service;
use App\Models\Testimonial;
use App\Support\Lokal;
use Filament\Support\Icons\Heroicon;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class SiteOverview extends StatsOverviewWidget
{
    protected static ?int $sort = 1;

    protected int|string|array $columnSpan = ['default' => 'full'];

    protected function getColumns(): int|array|null
    {
        return ['default' => 2, 'xl' => 4];
    }

    protected function getStats(): array
    {
        $unread = ContactMessage::unreadCount();
        $week = ContactMessage::query()->where('created_at', '>=', now()->subDays(7))->count();

        return [
            Stat::make(__('Pesan baru'), $unread)
                ->description($week.__(' dalam 7 hari terakhir'))
                ->descriptionIcon(Heroicon::OutlinedInbox)
                ->chart(array_values(MessagesChart::daily()))
                ->color($unread > 0 ? 'primary' : 'gray')
                ->url(ContactMessageResource::getUrl('index', ['filters' => ['is_read' => ['value' => '0']]])),
            Stat::make(__('Perawatan tampil'), Service::query()->where('is_active', true)->count())
                ->description(__('dari ').Service::count().__(' perawatan'))
                ->descriptionIcon(Heroicon::OutlinedSquares2x2)
                ->url(ServiceResource::getUrl('index')),
            Stat::make(__('Foto galeri'), PortfolioItem::query()->where('is_active', true)->count())
                ->description(PortfolioItem::query()->distinct()->count('category').__(' kategori'))
                ->descriptionIcon(Heroicon::OutlinedPhoto)
                ->url(PortfolioItemResource::getUrl('index')),
            Stat::make(__('Testimoni'), Testimonial::query()->where('is_active', true)->count())
                ->description(__('rata-rata ').Lokal::angka((float) Testimonial::query()->where('is_active', true)->avg('rating'), 1).__(' bintang'))
                ->descriptionIcon(Heroicon::OutlinedStar)
                ->url(TestimonialResource::getUrl('index')),
        ];
    }
}
