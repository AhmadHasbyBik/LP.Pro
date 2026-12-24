<?php

namespace App\Filament\Resources\ContactMessages;

use App\Filament\Resources\ContactMessages\Pages;
use App\Models\ContactMessage;
use App\Models\SiteSetting;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Actions\ActionGroup;
use Filament\Actions\BulkAction;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\ViewAction;
use Filament\Infolists\Components\TextEntry;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Collection;
use UnitEnum;

class ContactMessageResource extends Resource
{
    protected static ?string $model = ContactMessage::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedInbox;

    protected static string|UnitEnum|null $navigationGroup = 'Kotak Masuk';

    protected static ?int $navigationSort = 1;

    protected static ?string $modelLabel = 'pesan';

    protected static ?string $pluralModelLabel = 'Pesan Masuk';

    protected static ?string $navigationLabel = 'Pesan Masuk';

    protected static ?string $recordTitleAttribute = 'name';

    public static function canCreate(): bool
    {
        return false;
    }

    public static function getNavigationBadge(): ?string
    {
        $count = ContactMessage::unreadCount();

        return $count > 0 ? (string) $count : null;
    }

    public static function getNavigationBadgeColor(): ?string
    {
        return 'danger';
    }

    public static function getNavigationBadgeTooltip(): ?string
    {
        return 'Pesan belum dibaca';
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->components([
            Section::make()->columns(2)->schema([
                TextEntry::make('name')->label('Nama'),
                TextEntry::make('created_at')->label('Dikirim')->dateTime('d M Y, H:i'),
                TextEntry::make('whatsapp')->label('WhatsApp')->copyable()->copyMessage('Nomor disalin'),
                TextEntry::make('email')->label('Email')->placeholder('—')->copyable(),
                TextEntry::make('service')->label('Tipe unit diminati')->placeholder('—')->badge(),
                TextEntry::make('read_at')->label('Dibaca')->dateTime('d M Y, H:i')->placeholder('Belum'),
                TextEntry::make('message')->label('Pesan')->columnSpanFull()->prose(),
            ]),
        ]);
    }

    public static function replyWhatsappAction(): Action
    {
        return Action::make('replyWhatsapp')
            ->label('Balas via WhatsApp')
            ->icon(Heroicon::OutlinedChatBubbleOvalLeftEllipsis)
            ->color('success')
            ->url(fn (ContactMessage $record) => $record->whatsappReplyUrl(SiteSetting::current()->site_name), shouldOpenInNewTab: true)
            ->visible(fn (ContactMessage $record) => filled($record->whatsapp));
    }

    public static function replyEmailAction(): Action
    {
        return Action::make('replyEmail')
            ->label('Balas via email')
            ->icon(Heroicon::OutlinedEnvelope)
            ->color('gray')
            ->url(function (ContactMessage $record) {
                $site = SiteSetting::current()->site_name;
                $subject = rawurlencode('Re: Pertanyaan Anda di '.$site);
                $body = rawurlencode("Halo {$record->name},\n\nTerima kasih sudah menghubungi {$site}.\n\n");

                return "mailto:{$record->email}?subject={$subject}&body={$body}";
            }, shouldOpenInNewTab: true)
            ->visible(fn (ContactMessage $record) => filled($record->email));
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('created_at', 'desc')
            ->recordClasses(fn (ContactMessage $record) => $record->is_read ? null : 'font-semibold')
            ->columns([
                IconColumn::make('is_read')->label('')
                    ->icon(fn (bool $state) => $state ? Heroicon::OutlinedEnvelopeOpen : Heroicon::Envelope)
                    ->color(fn (bool $state) => $state ? 'gray' : 'primary')
                    ->tooltip(fn (bool $state) => $state ? 'Sudah dibaca' : 'Belum dibaca'),
                TextColumn::make('name')->label('Nama')->searchable()
                    ->description(fn (ContactMessage $record) => $record->whatsapp),
                TextColumn::make('service')->label('Tipe unit')->badge()->placeholder('—')->searchable(),
                TextColumn::make('message')->label('Pesan')->limit(60)->wrap()->searchable(),
                TextColumn::make('created_at')->label('Masuk')->since()->sortable()
                    ->tooltip(fn (ContactMessage $record) => $record->created_at?->format('d M Y H:i')),
            ])
            ->filters([
                TernaryFilter::make('is_read')
                    ->label('Status baca')
                    ->placeholder('Semua pesan')
                    ->trueLabel('Sudah dibaca')
                    ->falseLabel('Belum dibaca'),
            ])
            ->recordActions([
                ViewAction::make()->label('Buka')
                    ->modalHeading(fn (ContactMessage $record) => 'Pesan dari '.$record->name)
                    ->mutateRecordDataUsing(function (array $data, ContactMessage $record): array {
                        $record->markAsRead();

                        return $data;
                    })
                    ->extraModalFooterActions(fn () => [
                        static::replyWhatsappAction(),
                        static::replyEmailAction(),
                    ]),
                static::replyWhatsappAction()->iconButton()->tooltip('Balas via WhatsApp'),
                ActionGroup::make([
                    static::replyEmailAction(),
                    Action::make('toggleRead')
                        ->label(fn (ContactMessage $record) => $record->is_read ? 'Tandai belum dibaca' : 'Tandai sudah dibaca')
                        ->icon(Heroicon::OutlinedCheck)
                        ->action(fn (ContactMessage $record) => $record->is_read ? $record->markAsUnread() : $record->markAsRead()),
                    DeleteAction::make(),
                ]),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    BulkAction::make('markRead')
                        ->label('Tandai sudah dibaca')
                        ->icon(Heroicon::OutlinedEnvelopeOpen)
                        ->action(fn (Collection $records) => $records->each->markAsRead())
                        ->deselectRecordsAfterCompletion(),
                    DeleteBulkAction::make(),
                ]),
            ])
            ->emptyStateHeading('Belum ada pesan')
            ->emptyStateDescription('Pesan dari formulir kontak di situs akan muncul di sini.');
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListContactMessages::route('/'),
        ];
    }
}
