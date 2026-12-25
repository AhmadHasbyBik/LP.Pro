<?php

namespace App\Filament\Resources\Heroes;

use App\Filament\Concerns\LabelTerjemahan;
use App\Filament\Support\Fields;
use App\Models\Hero;
use App\Support\Lokal;
use BackedEnum;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use UnitEnum;

class HeroResource extends Resource
{
    use LabelTerjemahan;

    protected static ?string $model = Hero::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedSparkles;

    protected static string|UnitEnum|null $navigationGroup = 'Konten Halaman';

    protected static ?int $navigationSort = 1;

    protected static ?string $modelLabel = 'hero';

    protected static ?string $pluralModelLabel = 'Hero (Banner Utama)';

    protected static ?string $navigationLabel = 'Hero';

    protected static ?string $recordTitleAttribute = 'title';

    public static function form(Schema $schema): Schema
    {
        return $schema->columns(3)->components([
            Section::make(__('Teks utama'))
                ->description(__('Bagian pertama yang dilihat pengunjung. Hanya hero teratas yang tampil yang dipakai.'))
                ->columnSpan(2)
                ->schema([
                    TextInput::make('eyebrow')->label(__('Label kecil di atas judul'))->placeholder(__('Klinik perawatan kulit · Semarang'))->maxLength(120),
                    TextInput::make('title')->label(__('Judul besar'))->required()->maxLength(160)
                        ->helperText(__('Tulis singkat, 4–9 kata. Kata/frasa yang sama dengan "Kata penekanan" akan dicetak miring berwarna.')),
                    TextInput::make('highlight')->label(__('Kata penekanan'))->maxLength(60)->placeholder(__('dirawat dengan tenang.')),
                    Textarea::make('subtitle')->label(__('Kalimat pendukung'))->rows(3)->maxLength(320),
                    Grid::make(2)->schema([
                        TextInput::make('primary_cta_label')->label(__('Tombol utama: teks'))->placeholder(__('Reservasi Sekarang')),
                        TextInput::make('primary_cta_url')->label(__('Tombol utama: tautan'))->placeholder(Lokal::inggris() ? '#booking' : '#reservasi')
                            ->helperText(__('Kosongkan untuk menuju bagian Reservasi.')),
                        TextInput::make('secondary_cta_label')->label(__('Tombol kedua: teks'))->placeholder(__('Lihat Perawatan')),
                        TextInput::make('secondary_cta_url')->label(__('Tombol kedua: tautan'))->placeholder(Lokal::inggris() ? '#treatments' : '#perawatan'),
                    ]),
                    Grid::make(2)->schema([
                        TextInput::make('trust_value')->label(__('Badge kepercayaan: angka'))->placeholder('4,9/5'),
                        TextInput::make('trust_label')->label(__('Badge kepercayaan: teks'))->placeholder(__('dari 180+ ulasan Google')),
                    ]),
                ]),
            Section::make(__('Gambar'))
                ->columnSpan(1)
                ->schema([
                    Fields::image('image', 'hero', ['4:5' => '4:5', '3:4' => '3:4', 'Bebas' => null])->label(__('Foto utama (potret)')),
                    Fields::image('image_secondary', 'hero', ['4:5' => '4:5', '1:1' => '1:1', 'Bebas' => null])->label(__('Foto kecil (detail)')),
                    TextInput::make('image_alt')->label(__('Deskripsi foto (untuk SEO & tunanetra)')),
                    Fields::visible(),
                ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return Fields::sortableTable($table)
            ->columns([
                ImageColumn::make('image')->label(__('Foto'))->disk('public')->height(56),
                TextColumn::make('title')->label(__('Judul'))->searchable()->wrap(),
                TextColumn::make('primary_cta_label')->label(__('Tombol utama'))->toggleable(),
                Fields::visibleColumn(),
            ])
            ->filters([Fields::visibleFilter()]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListHeroes::route('/'),
            'create' => Pages\CreateHero::route('/create'),
            'edit' => Pages\EditHero::route('/{record}/edit'),
        ];
    }
}
