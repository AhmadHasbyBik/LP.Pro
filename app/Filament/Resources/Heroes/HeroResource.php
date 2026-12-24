<?php

namespace App\Filament\Resources\Heroes;

use App\Filament\Resources\Heroes\Pages;
use App\Models\Hero;
use App\Filament\Support\Fields;
use BackedEnum;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Repeater;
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
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use UnitEnum;

class HeroResource extends Resource
{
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
            Section::make('Teks utama')
                ->description('Bagian pertama yang dilihat pengunjung. Hanya hero teratas yang tampil yang dipakai.')
                ->columnSpan(2)
                ->schema([
                    TextInput::make('eyebrow')->label('Label kecil di atas judul')->placeholder('Klinik perawatan kulit · Semarang')->maxLength(120),
                    TextInput::make('title')->label('Judul besar')->required()->maxLength(160)
                        ->helperText('Tulis singkat, 4–9 kata. Kata/frasa yang sama dengan "Kata penekanan" akan dicetak miring berwarna.'),
                    TextInput::make('highlight')->label('Kata penekanan')->maxLength(60)->placeholder('dirawat dengan tenang.'),
                    Textarea::make('subtitle')->label('Kalimat pendukung')->rows(3)->maxLength(320),
                    Grid::make(2)->schema([
                        TextInput::make('primary_cta_label')->label('Tombol utama: teks')->placeholder('Reservasi Sekarang'),
                        TextInput::make('primary_cta_url')->label('Tombol utama: tautan')->placeholder('#reservasi')
                            ->helperText('Kosongkan untuk menuju bagian Reservasi.'),
                        TextInput::make('secondary_cta_label')->label('Tombol kedua: teks')->placeholder('Lihat Perawatan'),
                        TextInput::make('secondary_cta_url')->label('Tombol kedua: tautan')->placeholder('#perawatan'),
                    ]),
                    Grid::make(2)->schema([
                        TextInput::make('trust_value')->label('Badge kepercayaan: angka')->placeholder('4,9/5'),
                        TextInput::make('trust_label')->label('Badge kepercayaan: teks')->placeholder('dari 180+ ulasan Google'),
                    ]),
                ]),
            Section::make('Gambar')
                ->columnSpan(1)
                ->schema([
                    Fields::image('image', 'hero', ['4:5' => '4:5', '3:4' => '3:4', 'Bebas' => null])->label('Foto utama (potret)'),
                    Fields::image('image_secondary', 'hero', ['4:5' => '4:5', '1:1' => '1:1', 'Bebas' => null])->label('Foto kecil (detail)'),
                    TextInput::make('image_alt')->label('Deskripsi foto (untuk SEO & tunanetra)'),
                    Fields::visible(),
                ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return Fields::sortableTable($table)
            ->columns([
                ImageColumn::make('image')->label('Foto')->disk('public')->height(56),
                TextColumn::make('title')->label('Judul')->searchable()->wrap(),
                TextColumn::make('primary_cta_label')->label('Tombol utama')->toggleable(),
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
