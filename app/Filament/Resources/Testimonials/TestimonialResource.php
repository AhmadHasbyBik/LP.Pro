<?php

namespace App\Filament\Resources\Testimonials;

use App\Filament\Resources\Testimonials\Pages;
use App\Models\Testimonial;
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

class TestimonialResource extends Resource
{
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
            Section::make('Ulasan')->columnSpan(2)->schema([
                Textarea::make('quote')->label('Isi testimoni')->required()->rows(5)->maxLength(600),
                Grid::make(2)->schema([
                    TextInput::make('name')->label('Nama pasien')->required()->maxLength(80),
                    TextInput::make('role')->label('Keterangan')->placeholder('Pemilik rumah, Dago')->maxLength(100),
                    TextInput::make('project')->label('Perawatan')->placeholder('Perawatan Jerawat')->maxLength(100),
                    Select::make('rating')->label('Rating')->options([5 => '★★★★★ (5)', 4 => '★★★★ (4)', 3 => '★★★ (3)'])->default(5)->required()->native(false),
                ]),
            ]),
            Section::make('Foto pasien')->columnSpan(1)->schema([
                Fields::image('avatar', 'testimoni', ['1:1' => '1:1'])->label('Foto (opsional)')
                    ->avatar()->imageAspectRatio('1:1')->automaticallyCropImagesToAspectRatio()
                    ->helperText('Opsional. Bila kosong, inisial nama yang ditampilkan.'),
                Fields::visible(),
            ]),
        ]);
    }

    public static function table(Table $table): Table
    {
        return Fields::sortableTable($table)
            ->columns([
                ImageColumn::make('avatar')->label('')->disk('public')->circular()->height(40)
                    ->defaultImageUrl(fn (Testimonial $record) => \App\Filament\Support\Fields::initialsAvatar($record->name)),
                TextColumn::make('name')->label('Nama')->searchable()->weight('medium')->description(fn (Testimonial $record) => $record->role),
                TextColumn::make('quote')->label('Testimoni')->limit(70)->wrap()->searchable(),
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
