<?php

namespace App\Filament\Support;

use App\Support\SiteContent;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteAction;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Toggle;
use Filament\Tables\Columns\ToggleColumn;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;

/**
 * Komponen yang dipakai berulang di semua resource konten.
 */
class Fields
{
    /**
     * Unggah gambar dengan pratinjau + editor crop. Disimpan di disk public
     * lalu otomatis dibuatkan versi WebP beberapa ukuran (lihat ResponsiveImage).
     *
     * @param  array<string, string|null>  $ratios
     */
    public static function image(string $name, string $directory, array $ratios = ['Bebas' => null, '4:5' => '4:5', '3:4' => '3:4', '1:1' => '1:1', '4:3' => '4:3', '16:9' => '16:9']): FileUpload
    {
        return FileUpload::make($name)
            ->image()
            ->disk('public')
            ->directory($directory)
            ->visibility('public')
            ->acceptedFileTypes(['image/jpeg', 'image/png', 'image/webp'])
            ->maxSize(8192)
            ->imageEditor()
            ->imageEditorAspectRatioOptions(collect($ratios)->mapWithKeys(fn ($rasio, $label) => [__($label) => $rasio])->all())
            ->automaticallyResizeImagesMode('contain')
            ->automaticallyResizeImagesToWidth('2400')
            ->automaticallyResizeImagesToHeight('2400')
            ->imagePreviewHeight('220')
            ->openable()
            ->downloadable()
            ->helperText(__('Format JPG, PNG, atau WebP, maksimal 8 MB. Klik ikon pensil untuk memotong (crop). Gambar otomatis dikompres ke WebP.'));
    }

    public static function visible(): Toggle
    {
        return Toggle::make('is_active')
            ->label(__('Tampilkan di situs'))
            ->helperText(__('Matikan untuk menyembunyikan tanpa menghapus.'))
            ->default(true)
            ->inline(false);
    }

    public static function visibleColumn(): ToggleColumn
    {
        return ToggleColumn::make('is_active')->label(__('Tampil'));
    }

    public static function visibleFilter(): TernaryFilter
    {
        return TernaryFilter::make('is_active')
            ->label('Status')
            ->placeholder(__('Semua'))
            ->trueLabel(__('Tampil'))
            ->falseLabel(__('Tersembunyi'));
    }

    /**
     * Tabel standar: bisa diurutkan dengan drag-and-drop, aksi ubah & hapus.
     */
    public static function sortableTable(Table $table): Table
    {
        return $table
            ->reorderable('sort')
            // Urutan disimpan lewat satu query massal (tanpa event model), jadi
            // cache konten publik dibersihkan manual agar urutan baru langsung tampil.
            ->afterReordering(fn () => SiteContent::flush())
            ->defaultSort('sort')
            ->paginated(false)
            ->reorderRecordsTriggerAction(fn ($action, bool $isReordering) => $action
                ->button()
                ->label($isReordering ? __('Selesai mengurutkan') : __('Ubah urutan')))
            ->recordActions([
                EditAction::make()->label(__('Ubah')),
                DeleteAction::make()->label(__('Hapus')),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }

    /** Avatar inisial lokal (tanpa layanan pihak ketiga). */
    public static function initialsAvatar(string $name): string
    {
        $initials = collect(preg_split('/\s+/', trim($name)))->filter()->take(2)
            ->map(fn ($w) => mb_strtoupper(mb_substr($w, 0, 1)))->implode('');
        $svg = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#E7DFD3"/>'
            .'<text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif" font-size="24" fill="#4D463C">'.e($initials).'</text></svg>';

        return 'data:image/svg+xml;base64,'.base64_encode($svg);
    }
}
