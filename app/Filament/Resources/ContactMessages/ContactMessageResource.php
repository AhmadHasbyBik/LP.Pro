<?php

namespace App\Filament\Resources\ContactMessages;

use App\Filament\Concerns\LabelTerjemahan;
use App\Models\ContactMessage;
use App\Models\SiteSetting;
use App\Support\Lokal;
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
    use LabelTerjemahan;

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
        return __('Pesan belum dibaca');
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->components([
            Section::make()->columns(2)->schema([
                TextEntry::make('name')->label(__('Nama')),
                TextEntry::make('created_at')->label(__('Dikirim'))->dateTime(Lokal::polaWaktu()),
                TextEntry::make('whatsapp')->label(__('WhatsApp'))->copyable()->copyMessage(__('Nomor disalin')),
                TextEntry::make('email')->label('Email')->placeholder('—')->copyable(),
                TextEntry::make('service')->label(__('Tipe unit diminati'))->placeholder('—')->badge(),
                TextEntry::make('read_at')->label(__('Dibaca'))->dateTime(Lokal::polaWaktu())->placeholder(__('Belum')),
                TextEntry::make('message')->label(__('Pesan'))->columnSpanFull()->prose(),
            ]),
        ]);
    }

    public static function replyWhatsappAction(): Action
    {
        return Action::make('replyWhatsapp')
            ->label(__('Balas via WhatsApp'))
            ->icon(Heroicon::OutlinedChatBubbleOvalLeftEllipsis)
            ->color('success')
            ->url(fn (ContactMessage $record) => $record->whatsappReplyUrl(SiteSetting::current()->site_name), shouldOpenInNewTab: true)
            ->visible(fn (ContactMessage $record) => static::pakaiWhatsapp() && filled($record->whatsapp));
    }

    /** Edisi Inggris: WhatsApp hanya ditawarkan bila nomornya diisi di Pengaturan Situs. */
    protected static function pakaiWhatsapp(): bool
    {
        return ! Lokal::inggris() || filled(SiteSetting::current()->whatsapp);
    }

    /** Tombol balas utama di tabel: WhatsApp, atau email bila WhatsApp tidak dipakai. */
    public static function replyAction(): Action
    {
        return static::pakaiWhatsapp() ? static::replyWhatsappAction() : static::replyEmailAction();
    }

    public static function replyEmailAction(): Action
    {
        return Action::make('replyEmail')
            ->label(__('Balas via email'))
            ->icon(Heroicon::OutlinedEnvelope)
            ->color('gray')
            ->url(function (ContactMessage $record) {
                $site = SiteSetting::current()->site_name;
                $subject = rawurlencode(__('Re: Pertanyaan Anda di ').$site);
                $body = rawurlencode(__('Halo :nama,', ['nama' => $record->name])."\n\n".__('Terima kasih sudah menghubungi :situs.', ['situs' => $site])."\n\n");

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
                    ->tooltip(fn (bool $state) => $state ? __('Sudah dibaca') : __('Belum dibaca')),
                TextColumn::make('name')->label(__('Nama'))->searchable()
                    ->description(fn (ContactMessage $record) => $record->whatsapp),
                TextColumn::make('service')->label(__('Tipe unit'))->badge()->placeholder('—')->searchable(),
                TextColumn::make('message')->label(__('Pesan'))->limit(60)->wrap()->searchable(),
                TextColumn::make('created_at')->label(__('Masuk'))->since()->sortable()
                    ->tooltip(fn (ContactMessage $record) => Lokal::inggris() ? Lokal::waktu($record->created_at) : $record->created_at?->format('d M Y H:i')),
            ])
            ->filters([
                TernaryFilter::make('is_read')
                    ->label(__('Status baca'))
                    ->placeholder(__('Semua pesan'))
                    ->trueLabel(__('Sudah dibaca'))
                    ->falseLabel(__('Belum dibaca')),
            ])
            ->recordActions([
                ViewAction::make()->label(__('Buka'))
                    ->modalHeading(fn (ContactMessage $record) => __('Pesan dari ').$record->name)
                    ->mutateRecordDataUsing(function (array $data, ContactMessage $record): array {
                        $record->markAsRead();

                        return $data;
                    })
                    ->extraModalFooterActions(fn () => [
                        static::replyWhatsappAction(),
                        static::replyEmailAction(),
                    ]),
                static::pakaiWhatsapp()
                    ? static::replyWhatsappAction()->iconButton()->tooltip(__('Balas via WhatsApp'))
                    : static::replyEmailAction()->iconButton()->tooltip(__('Balas via email')),
                ActionGroup::make([
                    static::replyEmailAction(),
                    Action::make('toggleRead')
                        ->label(fn (ContactMessage $record) => $record->is_read ? __('Tandai belum dibaca') : __('Tandai sudah dibaca'))
                        ->icon(Heroicon::OutlinedCheck)
                        ->action(fn (ContactMessage $record) => $record->is_read ? $record->markAsUnread() : $record->markAsRead()),
                    DeleteAction::make(),
                ]),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    BulkAction::make('markRead')
                        ->label(__('Tandai sudah dibaca'))
                        ->icon(Heroicon::OutlinedEnvelopeOpen)
                        ->action(fn (Collection $records) => $records->each->markAsRead())
                        ->deselectRecordsAfterCompletion(),
                    DeleteBulkAction::make(),
                ]),
            ])
            ->emptyStateHeading(__('Belum ada pesan'))
            ->emptyStateDescription(__('Pesan dari formulir kontak di situs akan muncul di sini.'));
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListContactMessages::route('/'),
        ];
    }
}
