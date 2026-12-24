<?php

namespace App\Filament\Resources\Stats;

use App\Filament\Resources\Stats\Pages;
use App\Models\Stat;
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

class StatResource extends Resource
{
    protected static ?string $model = Stat::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedChartBar;

    protected static string|UnitEnum|null $navigationGroup = 'Konten Halaman';

    protected static ?int $navigationSort = 2;

    protected static ?string $modelLabel = 'angka';

    protected static ?string $pluralModelLabel = 'Angka Pencapaian';

    protected static ?string $navigationLabel = 'Angka Pencapaian';

    protected static ?string $recordTitleAttribute = 'label';

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            Section::make()->columns(3)->schema([
                TextInput::make('prefix')->label('Awalan')->placeholder('±')->maxLength(20),
                TextInput::make('value')->label('Angka')->numeric()->required()->step(0.1)
                    ->helperText('Hanya angka. Contoh: 240 atau 4.9'),
                TextInput::make('suffix')->label('Akhiran')->placeholder('+ / % / th')->maxLength(20),
                TextInput::make('label')->label('Keterangan')->required()->maxLength(80)->columnSpan(2)->placeholder('Kunjungan pasien'),
                Fields::visible(),
                TextInput::make('description')->label('Penjelasan singkat (opsional)')->maxLength(160)->columnSpanFull(),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return Fields::sortableTable($table)
            ->columns([
                TextColumn::make('value')->label('Angka')
                    ->formatStateUsing(fn (Stat $record) => $record->prefix.rtrim(rtrim(number_format($record->value, 1, ',', '.'), '0'), ',').$record->suffix)
                    ->weight('bold')->size('lg'),
                TextColumn::make('label')->label('Keterangan')->searchable(),
                TextColumn::make('description')->label('Penjelasan')->limit(50)->toggleable(),
                Fields::visibleColumn(),
            ])
            ->filters([Fields::visibleFilter()]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListStats::route('/'),
            'create' => Pages\CreateStat::route('/create'),
            'edit' => Pages\EditStat::route('/{record}/edit'),
        ];
    }
}
