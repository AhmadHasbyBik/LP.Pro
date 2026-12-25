<?php

namespace App\Filament\Resources\PortfolioItems;

use App\Filament\Concerns\LabelTerjemahan;
use App\Filament\Support\Fields;
use App\Models\PortfolioItem;
use BackedEnum;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use UnitEnum;

class PortfolioItemResource extends Resource
{
    use LabelTerjemahan;

    protected static ?string $model = PortfolioItem::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedPhoto;

    protected static string|UnitEnum|null $navigationGroup = 'Konten Halaman';

    protected static ?int $navigationSort = 5;

    protected static ?string $modelLabel = 'foto galeri';

    protected static ?string $pluralModelLabel = 'Galeri Portofolio';

    protected static ?string $navigationLabel = 'Galeri Portofolio';

    protected static ?string $recordTitleAttribute = 'title';

    public static function form(Schema $schema): Schema
    {
        return $schema->columns(3)->components([
            Section::make(__('Foto'))->columnSpan(2)->schema([
                Fields::image('image', 'galeri')->label(__('Foto proyek'))->required()
                    ->helperText(__('Foto potret, lanskap, maupun persegi akan tersusun rapi otomatis (masonry). Maks. 8 MB.')),
            ]),
            Section::make(__('Keterangan'))->columnSpan(1)->schema([
                TextInput::make('title')->label(__('Judul proyek'))->required()->maxLength(120),
                Select::make('category')->label(__('Kategori'))->required()
                    ->options(fn () => PortfolioItem::categoryOptions())
                    ->searchable()
                    ->createOptionForm([TextInput::make('category')->label(__('Kategori baru'))->required()])
                    ->createOptionUsing(fn (array $data) => $data['category'])
                    ->helperText(__('Pilih kategori yang ada atau ketik baru lewat tombol +.')),
                TextInput::make('location')->label(__('Lokasi'))->placeholder(__('Dago, Bandung')),
                TextInput::make('year')->label(__('Tahun'))->numeric()->minValue(1990)->maxValue(2100),
                Textarea::make('description')->label(__('Deskripsi singkat'))->rows(3)->maxLength(500),
                Fields::visible(),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return Fields::sortableTable($table)
            ->columns([
                ImageColumn::make('image')->label(__('Foto'))->disk('public')->height(64),
                TextColumn::make('title')->label(__('Judul'))->searchable()->weight('medium')
                    ->description(fn (PortfolioItem $record) => trim($record->location.($record->year ? ' · '.$record->year : ''), ' ·')),
                TextColumn::make('category')->label(__('Kategori'))->badge()->searchable(),
                Fields::visibleColumn(),
            ])
            ->filters([
                SelectFilter::make('category')->label(__('Kategori'))->options(fn () => PortfolioItem::categoryOptions()),
                Fields::visibleFilter(),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListPortfolioItems::route('/'),
            'create' => Pages\CreatePortfolioItem::route('/create'),
            'edit' => Pages\EditPortfolioItem::route('/{record}/edit'),
        ];
    }
}
