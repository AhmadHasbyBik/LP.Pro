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
            Stat::make('Pesan baru', $unread)
                ->description($week.' dalam 7 hari terakhir')
                ->descriptionIcon(Heroicon::OutlinedInbox)
                ->chart(array_values(MessagesChart::daily()))
                ->color($unread > 0 ? 'primary' : 'gray')
                ->url(ContactMessageResource::getUrl('index', ['filters' => ['is_read' => ['value' => '0']]])),
            Stat::make('Tipe unit tampil', Service::query()->where('is_active', true)->count())
                ->description('dari '.Service::count().' tipe unit')
                ->descriptionIcon(Heroicon::OutlinedSquares2x2)
                ->url(ServiceResource::getUrl('index')),
            Stat::make('Foto galeri', PortfolioItem::query()->where('is_active', true)->count())
                ->description(PortfolioItem::query()->distinct()->count('category').' kategori')
                ->descriptionIcon(Heroicon::OutlinedPhoto)
                ->url(PortfolioItemResource::getUrl('index')),
            Stat::make('Testimoni', Testimonial::query()->where('is_active', true)->count())
                ->description('rata-rata '.number_format((float) Testimonial::query()->where('is_active', true)->avg('rating'), 1, ',', '.').' bintang')
                ->descriptionIcon(Heroicon::OutlinedStar)
                ->url(TestimonialResource::getUrl('index')),
        ];
    }
}
