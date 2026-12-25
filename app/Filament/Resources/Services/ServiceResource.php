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

    protected static ?string $modelLabel = 'perawatan';

    protected static ?string $pluralModelLabel = 'Perawatan';

    protected static ?string $navigationLabel = 'Perawatan';

    protected static ?string $recordTitleAttribute = 'title';

    /** Ikon yang tersedia di halaman publik (lucide). */
    public const ICONS = [
        'flower-2' => 'Bunga (facial / relaksasi)',
        'sparkles' => 'Kilau (brightening)',
        'droplet' => 'Tetes (jerawat / hidrasi)',
        'flask-conical' => 'Labu (peeling)',
        'pipette' => 'Pipet (serum / microneedling)',
        'zap' => 'Kilat (laser)',
        'gem' => 'Permata (skin booster)',
        'scan-face' => 'Wajah (analisis kulit)',
        'sun-medium' => 'Matahari (perlindungan UV)',
        'leaf' => 'Daun (perawatan alami)',
        'stethoscope' => 'Stetoskop (konsultasi dokter)',
    ];

    public static function form(Schema $schema): Schema
    {
        return $schema->columns(3)->components([
            Section::make(__('Informasi perawatan'))->columnSpan(2)->schema([
                TextInput::make('title')->label(__('Nama perawatan'))->required()->maxLength(80),
                Textarea::make('summary')->label(__('Ringkasan (1–2 kalimat)'))->rows(2)->maxLength(300)->required(),
                TagsInput::make('features')->label(__('Poin yang didapat'))
                    ->placeholder(__('Ketik lalu tekan Enter'))
                    ->helperText(__('3–4 poin singkat, mis. "Ekstraksi steril", "Masker penenang".')),
                Grid::make(3)->schema([
                    TextInput::make('price_from')->label(__('Harga mulai (Rp)'))->numeric()->prefix(Lokal::simbolUang())
                        ->helperText(__('Kosongkan bila harga ditentukan setelah konsultasi.')),
                    TextInput::make('price_unit')->label(__('Satuan'))->placeholder('/sesi')->maxLength(40),
                    TextInput::make('price_note')->label(__('Durasi'))->placeholder(__('60 menit'))->helperText(__('Tampil di samping nama perawatan.')),
                ]),
            ]),
            Section::make(__('Tampilan'))->columnSpan(1)->schema([
                Select::make('icon')->label(__('Ikon'))->options(array_map(fn (string $label) => __($label), self::ICONS))->native(false)->searchable(),
                Fields::image('image', 'perawatan', ['1:1' => '1:1', '4:5' => '4:5', '4:3' => '4:3', 'Bebas' => null])->label(__('Foto (opsional)')),
                Toggle::make('is_featured')->label(__('Tandai "Paling diminati"'))->helperText(__('Perawatan ini terbuka lebih dulu di daftar. Disarankan hanya satu.')),
                Fields::visible(),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return Fields::sortableTable($table)
            ->columns([
                ImageColumn::make('image')->label(__('Foto'))->disk('public')->height(48),
                TextColumn::make('title')->label(__('Perawatan'))->searchable()->weight('medium')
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
