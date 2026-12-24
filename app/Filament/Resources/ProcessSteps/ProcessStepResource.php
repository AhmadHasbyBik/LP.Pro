<?php

namespace App\Filament\Resources\ProcessSteps;

use App\Filament\Resources\ProcessSteps\Pages;
use App\Models\ProcessStep;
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

class ProcessStepResource extends Resource
{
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
                TextInput::make('title')->label('Nama langkah')->required()->maxLength(80)->columnSpan(2),
                TextInput::make('duration')->label('Durasi (opsional)')->placeholder('1–2 minggu')->maxLength(60),
                Textarea::make('description')->label('Penjelasan')->rows(3)->maxLength(400)->columnSpanFull(),
                Fields::visible(),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return Fields::sortableTable($table)
            ->columns([
                TextColumn::make('sort')->label('No.')->formatStateUsing(fn ($state, $rowLoop) => str_pad((string) $rowLoop->iteration, 2, '0', STR_PAD_LEFT))->color('gray'),
                TextColumn::make('title')->label('Langkah')->searchable()->weight('medium')
                    ->description(fn (ProcessStep $record) => \Illuminate\Support\Str::limit($record->description, 80)),
                TextColumn::make('duration')->label('Durasi'),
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
