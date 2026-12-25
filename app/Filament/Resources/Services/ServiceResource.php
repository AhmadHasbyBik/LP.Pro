<?php

namespace App\Filament\Resources\Services;

use App\Filament\Concerns\LabelTerjemahan;
use App\Filament\Support\Fields;
use App\Models\Service;
use App\Support\Lokal;
use BackedEnum;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TagsInput;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Toggle;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Support\Str;
use UnitEnum;

class ServiceResource extends Resource
{
    use LabelTerjemahan;

    protected static ?string $model = Service::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedSquares2x2;

    protected static string|UnitEnum|null $navigationGroup = 'Konten Halaman';

    protected static ?int $navigationSort = 3;

    protected static ?string $modelLabel = 'tipe unit';

    protected static ?string $pluralModelLabel = 'Tipe Unit';

    protected static ?string $navigationLabel = 'Tipe Unit';

    protected static ?string $recordTitleAttribute = 'title';

    /** Ikon yang tersedia di halaman publik (lucide). */
    public const ICONS = [
        'house' => 'Rumah 1 lantai',
        'house-plus' => 'Rumah 2 lantai / tumbuh',
        'building-2' => 'Ruko / gedung',
        'store' => 'Kios / komersial',
        'warehouse' => 'Gudang',
        'land-plot' => 'Kavling siap bangun',
        'key-round' => 'Unit siap huni',
        'trees' => 'Cluster taman',
        'tree-pine' => 'Cluster hutan pinus',
        'layout-grid' => 'Siteplan',
    ];

    public static function form(Schema $schema): Schema
    {
        return $schema->columns(3)->components([
            Section::make(__('Informasi tipe unit'))->columnSpan(2)->schema([
                TextInput::make('title')->label(__('Nama tipe'))->required()->maxLength(80),
                Textarea::make('summary')->label(__('Ringkasan (1–2 kalimat)'))->rows(2)->maxLength(300)->required(),
                TagsInput::make('features')->label(__('Spesifikasi singkat'))
                    ->placeholder(__('Ketik lalu tekan Enter'))
                    ->helperText(__('Tampil sebagai label kecil, mis. "LT 72 m²", "LB 36 m²", "2 KT · 1 KM", "Carport".')),
                Grid::make(3)->schema([
                    TextInput::make('price_from')->label(__('Harga mulai (Rp)'))->numeric()->prefix(Lokal::simbolUang())
                        ->helperText(__('Kosongkan bila "Hubungi kami".')),
                    TextInput::make('price_unit')->label(__('Satuan'))->placeholder(__('kosongkan = per unit'))->maxLength(40)
                        ->helperText(__('Kosong atau "/unit" ikut simulasi KPR. Isi "/m²" untuk kavling.')),
                    TextInput::make('price_note')->label(__('Catatan harga'))->placeholder(__('harga cash keras')),
                ]),
            ]),
            Section::make(__('Tampilan'))->columnSpan(1)->schema([
                Select::make('icon')->label(__('Ikon'))->options(array_map(fn (string $label) => __($label), self::ICONS))->native(false)->searchable(),
                Fields::image('image', 'unit', ['4:3' => '4:3', '16:9' => '16:9', '1:1' => '1:1', 'Bebas' => null])->label(__('Foto (opsional)')),
                Toggle::make('is_featured')->label(__('Jadikan kartu besar (unggulan)'))->helperText(__('Disarankan hanya satu tipe (paling diminati).')),
                Fields::visible(),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return Fields::sortableTable($table)
            ->columns([
                ImageColumn::make('image')->label(__('Foto'))->disk('public')->height(48),
                TextColumn::make('title')->label(__('Tipe unit'))->searchable()->weight('medium')
                    ->description(fn (Service $record) => Str::limit($record->summary, 70)),
                TextColumn::make('price_from')->label(__('Mulai dari'))
                    ->formatStateUsing(fn ($state, Service $record) => Lokal::uang((int) $state).($record->price_unit ? ' '.$record->price_unit : ''))
                    ->placeholder(__('Hubungi kami')),
                IconColumn::make('is_featured')->label(__('Unggulan'))->boolean(),
                Fields::visibleColumn(),
            ])
            ->filters([Fields::visibleFilter()]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListServices::route('/'),
            'create' => Pages\CreateService::route('/create'),
            'edit' => Pages\EditService::route('/{record}/edit'),
        ];
    }
}
