<?php

namespace App\Filament\Resources\PortfolioItems;

use App\Filament\Resources\PortfolioItems\Pages;
use App\Models\PortfolioItem;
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

class PortfolioItemResource extends Resource
{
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
            Section::make('Foto')->columnSpan(2)->schema([
                Fields::image('image', 'galeri')->label('Foto proyek')->required()
                    ->helperText('Foto potret, lanskap, maupun persegi akan tersusun rapi otomatis (masonry). Maks. 8 MB.'),
            ]),
            Section::make('Keterangan')->columnSpan(1)->schema([
                TextInput::make('title')->label('Judul proyek')->required()->maxLength(120),
                Select::make('category')->label('Kategori')->required()
                    ->options(fn () => PortfolioItem::categoryOptions())
                    ->searchable()
                    ->createOptionForm([TextInput::make('category')->label('Kategori baru')->required()])
                    ->createOptionUsing(fn (array $data) => $data['category'])
                    ->helperText('Pilih kategori yang ada atau ketik baru lewat tombol +.'),
                TextInput::make('location')->label('Lokasi')->placeholder('Dago, Bandung'),
                TextInput::make('year')->label('Tahun')->numeric()->minValue(1990)->maxValue(2100),
                Textarea::make('description')->label('Deskripsi singkat')->rows(3)->maxLength(500),
                Fields::visible(),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return Fields::sortableTable($table)
            ->columns([
                ImageColumn::make('image')->label('Foto')->disk('public')->height(64),
                TextColumn::make('title')->label('Judul')->searchable()->weight('medium')
                    ->description(fn (PortfolioItem $record) => trim($record->location.($record->year ? ' · '.$record->year : ''), ' ·')),
                TextColumn::make('category')->label('Kategori')->badge()->searchable(),
                Fields::visibleColumn(),
            ])
            ->filters([
                SelectFilter::make('category')->label('Kategori')->options(fn () => PortfolioItem::categoryOptions()),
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
