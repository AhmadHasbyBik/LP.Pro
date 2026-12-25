<?php

namespace App\Filament\Resources\Stats;

use App\Filament\Concerns\LabelTerjemahan;
use App\Filament\Support\Fields;
use App\Models\Stat;
use App\Support\Lokal;
use BackedEnum;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use UnitEnum;

class StatResource extends Resource
{
    use LabelTerjemahan;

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
                TextInput::make('prefix')->label(__('Awalan'))->placeholder('±')->maxLength(20),
                TextInput::make('value')->label(__('Angka'))->numeric()->required()->step(0.1)
                    ->helperText(__('Hanya angka. Contoh: 240 atau 4.9')),
                TextInput::make('suffix')->label(__('Akhiran'))->placeholder(__('+ / % / th'))->maxLength(20),
                TextInput::make('label')->label(__('Keterangan'))->required()->maxLength(80)->columnSpan(2)->placeholder(__('Kunjungan pasien')),
                Fields::visible(),
                TextInput::make('description')->label(__('Penjelasan singkat (opsional)'))->maxLength(160)->columnSpanFull(),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return Fields::sortableTable($table)
            ->columns([
                TextColumn::make('value')->label(__('Angka'))
                    ->formatStateUsing(fn (Stat $record) => $record->prefix.rtrim(rtrim(Lokal::angka($record->value, 1), '0'), ',.').$record->suffix)
                    ->weight('bold')->size('lg'),
                TextColumn::make('label')->label(__('Keterangan'))->searchable(),
                TextColumn::make('description')->label(__('Penjelasan'))->limit(50)->toggleable(),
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
