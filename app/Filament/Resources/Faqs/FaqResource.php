<?php

namespace App\Filament\Resources\Faqs;

use App\Filament\Concerns\LabelTerjemahan;
use App\Filament\Support\Fields;
use App\Models\Faq;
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

class FaqResource extends Resource
{
    use LabelTerjemahan;

    protected static ?string $model = Faq::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedQuestionMarkCircle;

    protected static string|UnitEnum|null $navigationGroup = 'Konten Halaman';

    protected static ?int $navigationSort = 7;

    protected static ?string $modelLabel = 'pertanyaan';

    protected static ?string $pluralModelLabel = 'FAQ';

    protected static ?string $navigationLabel = 'FAQ';

    protected static ?string $recordTitleAttribute = 'question';

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            Section::make()->schema([
                TextInput::make('question')->label(__('Pertanyaan'))->required()->maxLength(200),
                Textarea::make('answer')->label(__('Jawaban'))->required()->rows(5)->maxLength(1500)
                    ->helperText(__('Jawab jelas dan singkat. Jawaban ini juga dibaca Google (FAQ rich result).')),
                Fields::visible(),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return Fields::sortableTable($table)
            ->columns([
                TextColumn::make('question')->label(__('Pertanyaan'))->searchable()->weight('medium')->wrap()
                    ->description(fn (Faq $record) => Str::limit($record->answer, 90)),
                Fields::visibleColumn(),
            ])
            ->filters([Fields::visibleFilter()]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListFaqs::route('/'),
            'create' => Pages\CreateFaq::route('/create'),
            'edit' => Pages\EditFaq::route('/{record}/edit'),
        ];
    }
}
