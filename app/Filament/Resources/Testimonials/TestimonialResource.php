<?php

namespace App\Filament\Resources\Testimonials;

use App\Filament\Concerns\LabelTerjemahan;
use App\Filament\Support\Fields;
use App\Models\Testimonial;
use BackedEnum;
use Filament\Forms\Components\Select;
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

class TestimonialResource extends Resource
{
    use LabelTerjemahan;

    protected static ?string $model = Testimonial::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedChatBubbleLeftRight;

    protected static string|UnitEnum|null $navigationGroup = 'Konten Halaman';

    protected static ?int $navigationSort = 6;

    protected static ?string $modelLabel = 'testimoni';

    protected static ?string $pluralModelLabel = 'Testimoni Pasien';

    protected static ?string $navigationLabel = 'Testimoni Pasien';

    protected static ?string $recordTitleAttribute = 'name';

    public static function form(Schema $schema): Schema
    {
        return $schema->columns(3)->components([
            Section::make(__('Ulasan'))->columnSpan(2)->schema([
                Textarea::make('quote')->label(__('Isi testimoni'))->required()->rows(5)->maxLength(600),
                Grid::make(2)->schema([
                    TextInput::make('name')->label(__('Nama pasien'))->required()->maxLength(80),
                    TextInput::make('role')->label(__('Keterangan'))->placeholder(__('Pemilik rumah, Dago'))->maxLength(100),
                    TextInput::make('project')->label(__('Perawatan'))->placeholder(__('Perawatan Jerawat'))->maxLength(100),
                    Select::make('rating')->label('Rating')->options([5 => '★★★★★ (5)', 4 => '★★★★ (4)', 3 => '★★★ (3)'])->default(5)->required()->native(false),
                ]),
            ]),
            Section::make(__('Foto pasien'))->columnSpan(1)->schema([
                Fields::image('avatar', 'testimoni', ['1:1' => '1:1'])->label(__('Foto (opsional)'))
                    ->avatar()->imageAspectRatio('1:1')->automaticallyCropImagesToAspectRatio()
                    ->helperText(__('Opsional. Bila kosong, inisial nama yang ditampilkan.')),
                Fields::visible(),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return Fields::sortableTable($table)
            ->columns([
                ImageColumn::make('avatar')->label('')->disk('public')->circular()->height(40)
                    ->defaultImageUrl(fn (Testimonial $record) => Fields::initialsAvatar($record->name)),
                TextColumn::make('name')->label(__('Nama'))->searchable()->weight('medium')->description(fn (Testimonial $record) => $record->role),
                TextColumn::make('quote')->label(__('Testimoni'))->limit(70)->wrap()->searchable(),
                TextColumn::make('rating')->label('Rating')->formatStateUsing(fn ($state) => str_repeat('★', (int) $state)),
                Fields::visibleColumn(),
            ])
            ->filters([Fields::visibleFilter()]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListTestimonials::route('/'),
            'create' => Pages\CreateTestimonial::route('/create'),
            'edit' => Pages\EditTestimonial::route('/{record}/edit'),
        ];
    }
}
