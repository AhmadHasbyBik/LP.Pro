<?php

namespace App\Filament\Resources\ProcessSteps;

use App\Filament\Concerns\LabelTerjemahan;
use App\Filament\Support\Fields;
use App\Models\ProcessStep;
use BackedEnum;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Support\Str;
use UnitEnum;

class ProcessStepResource extends Resource
{
    use LabelTerjemahan;

    protected static ?string $model = ProcessStep::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedArrowPath;

    protected static string|UnitEnum|null $navigationGroup = 'Konten Halaman';

    protected static ?int $navigationSort = 4;

    protected static ?string $modelLabel = 'langkah';

    protected static ?string $pluralModelLabel = 'Alur Perawatan';

    protected static ?string $navigationLabel = 'Alur Perawatan';

    protected static ?string $recordTitleAttribute = 'title';

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            Section::make()->columns(3)->schema([
                TextInput::make('title')->label(__('Nama langkah'))->required()->maxLength(80)->columnSpan(2),
                TextInput::make('duration')->label(__('Durasi (opsional)'))->placeholder(__('1–2 minggu'))->maxLength(60),
                Textarea::make('description')->label(__('Penjelasan'))->rows(3)->maxLength(400)->columnSpanFull(),
                Fields::visible(),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return Fields::sortableTable($table)
            ->columns([
                TextColumn::make('sort')->label('No.')->formatStateUsing(fn ($state, $rowLoop) => str_pad((string) $rowLoop->iteration, 2, '0', STR_PAD_LEFT))->color('gray'),
                TextColumn::make('title')->label(__('Langkah'))->searchable()->weight('medium')
                    ->description(fn (ProcessStep $record) => Str::limit($record->description, 80)),
                TextColumn::make('duration')->label(__('Durasi')),
                Fields::visibleColumn(),
            ])
            ->filters([Fields::visibleFilter()]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListProcessSteps::route('/'),
            'create' => Pages\CreateProcessStep::route('/create'),
            'edit' => Pages\EditProcessStep::route('/{record}/edit'),
        ];
    }
}
