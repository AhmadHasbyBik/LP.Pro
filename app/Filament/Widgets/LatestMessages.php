<?php

namespace App\Filament\Widgets;

use App\Filament\Resources\ContactMessages\ContactMessageResource;
use App\Models\ContactMessage;
use Filament\Actions\Action;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Filament\Widgets\TableWidget;

class LatestMessages extends TableWidget
{
    protected static ?int $sort = 4;

    protected int|string|array $columnSpan = ['default' => 'full', 'lg' => 2];

    protected static ?string $heading = 'Pesan terbaru';

    protected function getTableHeading(): string
    {
        return __(static::$heading);
    }

    public function table(Table $table): Table
    {
        return $table
            ->query(ContactMessage::query()->latest()->limit(5))
            ->paginated(false)
            ->columns([
                IconColumn::make('is_read')->label('')->boolean()->visibleFrom('sm')
                    ->trueIcon('heroicon-o-envelope-open')->falseIcon('heroicon-s-envelope')
                    ->trueColor('gray')->falseColor('primary'),
                TextColumn::make('name')->label(__('Nama'))->weight('medium')->description(fn (ContactMessage $r) => $r->whatsapp),
                TextColumn::make('service')->label(__('Perawatan'))->badge()->placeholder('—')->visibleFrom('sm'),
                TextColumn::make('message')->label(__('Pesan'))->limit(60)->lineClamp(2)->wrap()->visibleFrom('md'),
                TextColumn::make('created_at')->label(__('Masuk'))->since()->color('gray')->grow(false),
            ])
            ->recordActions([
                ContactMessageResource::replyAction()->iconButton(),
            ])
            ->headerActions([
                Action::make('all')->label(__('Lihat semua'))->link()->url(ContactMessageResource::getUrl('index')),
            ])
            ->emptyStateHeading(__('Belum ada pesan masuk'));
    }
}
