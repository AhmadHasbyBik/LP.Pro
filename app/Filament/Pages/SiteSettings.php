<?php

namespace App\Filament\Pages;

use App\Filament\Support\Fields;
use App\Models\SiteSetting;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Filament\Schemas\Components\Actions;
use Filament\Schemas\Components\EmbeddedSchema;
use Filament\Schemas\Components\Form;
use Filament\Schemas\Components\Grid;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use UnitEnum;

/**
 * Satu formulir untuk semua pengaturan situs (identitas, kontak, sosmed, SEO, GA4).
 *
 * @property-read Schema $form
 */
class SiteSettings extends Page
{
    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedCog6Tooth;

    protected static string|UnitEnum|null $navigationGroup = 'Pengaturan';

    protected static ?int $navigationSort = 1;

    protected static ?string $navigationLabel = 'Pengaturan Situs';

    protected static ?string $title = 'Pengaturan Situs';

    protected static ?string $slug = 'pengaturan-situs';

    /** @var array<string, mixed>|null */
    public ?array $data = [];

    public function mount(): void
    {
        $this->form->fill(SiteSetting::current()->attributesToArray());
    }

    public function form(Schema $schema): Schema
    {
        return $schema
            ->model(SiteSetting::current())
            ->statePath('data')
            ->components([
                Tabs::make('Pengaturan')
                    ->persistTabInQueryString()
                    ->tabs([
                        Tab::make('Identitas')->icon(Heroicon::OutlinedBuildingStorefront)->schema([
                            Grid::make(2)->schema([
                                TextInput::make('site_name')->label('Nama usaha')->required()->maxLength(80),
                                TextInput::make('tagline')->label('Tagline')->maxLength(140),
                                TextInput::make('business_type')->label('Bidang usaha')->placeholder('Klinik kecantikan & perawatan kulit'),
                                TextInput::make('service_area')->label('Area layanan')->placeholder('Semarang & sekitarnya'),
                                TextInput::make('founded_year')->label('Tahun berdiri')->numeric()->minValue(1900)->maxValue(2100),
                            ]),
                            Grid::make(2)->schema([
                                Fields::image('logo', 'brand', ['Bebas' => null])->label('Logo (untuk latar terang)')
                                    ->acceptedFileTypes(['image/png', 'image/webp', 'image/svg+xml', 'image/jpeg'])
                                    ->helperText('Opsional. Bila kosong, logo teks bawaan yang dipakai. Disarankan PNG/SVG transparan.'),
                                Fields::image('logo_light', 'brand', ['Bebas' => null])->label('Logo putih (untuk latar gelap)')
                                    ->acceptedFileTypes(['image/png', 'image/webp', 'image/svg+xml', 'image/jpeg']),
                                Fields::image('favicon', 'brand', ['1:1' => '1:1'])->label('Favicon (ikon tab browser)')
                                    ->acceptedFileTypes(['image/png', 'image/svg+xml'])
                                    ->maxSize(512)
                                    ->helperText('Opsional. PNG persegi minimal 64×64 px atau SVG. Bila kosong, favicon bawaan yang dipakai.'),
                            ]),
                        ]),
                        Tab::make('Kontak & Lokasi')->icon(Heroicon::OutlinedMapPin)->schema([
                            Grid::make(2)->schema([
                                TextInput::make('whatsapp')->label('Nomor WhatsApp')->tel()->required()
                                    ->placeholder('0812 3456 7890')->helperText('Boleh diawali 0 atau 62.'),
                                TextInput::make('whatsapp_message')->label('Pesan pembuka WhatsApp')
                                    ->placeholder('Halo, saya ingin konsultasi.'),
                                TextInput::make('email')->label('Email publik')->email(),
                                TextInput::make('phone')->label('Telepon kantor')->tel(),
                                TextInput::make('notification_email')->label('Email penerima notifikasi formulir')->email()
                                    ->helperText('Setiap pesan dari formulir kontak dikirim ke alamat ini.'),
                                TextInput::make('opening_hours')->label('Jam praktik')->placeholder('Senin–Sabtu 10.00–20.00, Minggu 10.00–16.00 WIB')
                                    ->helperText('Slot jam di bagian Reservasi diatur di resources/js/lib/reservasi.ts.'),
                            ]),
                            Textarea::make('address')->label('Alamat lengkap')->rows(2),
                            Grid::make(3)->schema([
                                TextInput::make('city')->label('Kota'),
                                TextInput::make('province')->label('Provinsi'),
                                TextInput::make('postal_code')->label('Kode pos'),
                            ]),
                            TextInput::make('maps_url')->label('Tautan Google Maps')->url()->maxLength(1000)
                                ->helperText('Buka Google Maps → Bagikan → Salin link.'),
                            Textarea::make('maps_embed_url')->label('Link sematan peta (embed)')->rows(2)
                                ->helperText('Google Maps → Bagikan → Sematkan peta → salin isi src="…" saja (diawali https://www.google.com/maps/embed?…). Atau tempel seluruh kode <iframe>, sistem akan mengambil link-nya.')
                                ->dehydrateStateUsing(fn (?string $state) => static::extractEmbedSrc($state)),
                            Grid::make(2)->schema([
                                TextInput::make('latitude')->label('Latitude (opsional)')->numeric(),
                                TextInput::make('longitude')->label('Longitude (opsional)')->numeric(),
                            ]),
                        ]),
                        Tab::make('Media Sosial')->icon(Heroicon::OutlinedShare)->schema([
                            Grid::make(2)->schema([
                                TextInput::make('instagram')->label('Instagram')->url()->placeholder('https://instagram.com/…'),
                                TextInput::make('tiktok')->label('TikTok')->url()->placeholder('https://tiktok.com/@…'),
                                TextInput::make('facebook')->label('Facebook')->url(),
                                TextInput::make('youtube')->label('YouTube')->url(),
                                TextInput::make('linkedin')->label('LinkedIn')->url(),
                                TextInput::make('pinterest')->label('Pinterest')->url(),
                            ]),
                        ]),
                        Tab::make('Tentang Klinik')->icon(Heroicon::OutlinedBookOpen)->schema([
                            TextInput::make('about_eyebrow')->label('Label kecil')->placeholder('Tentang klinik'),
                            TextInput::make('about_title')->label('Judul')->maxLength(160),
                            Textarea::make('about_body')->label('Cerita singkat')->rows(6)
                                ->helperText('2–3 paragraf pendek. Pisahkan paragraf dengan baris kosong.'),
                            Grid::make(2)->schema([
                                Fields::image('about_image', 'tentang', ['3:4' => '3:4', '4:5' => '4:5', 'Bebas' => null])->label('Foto utama'),
                                Fields::image('about_image_secondary', 'tentang', ['1:1' => '1:1', '4:5' => '4:5', 'Bebas' => null])->label('Foto kecil'),
                            ]),
                            Repeater::make('about_values')->label('Nilai / keunggulan')
                                ->schema([
                                    TextInput::make('title')->label('Judul')->required()->maxLength(60),
                                    Textarea::make('description')->label('Penjelasan')->rows(2)->maxLength(220),
                                ])
                                ->columns(2)
                                ->reorderable()
                                ->collapsible()
                                ->itemLabel(fn (array $state) => $state['title'] ?? null)
                                ->addActionLabel('Tambah nilai')
                                ->maxItems(6)
                                ->defaultItems(0),
                        ]),
                        Tab::make('Ajakan & Footer')->icon(Heroicon::OutlinedMegaphone)->schema([
                            TextInput::make('cta_title')->label('Judul ajakan besar')->maxLength(140),
                            Textarea::make('cta_body')->label('Teks ajakan')->rows(3),
                            TextInput::make('cta_button_label')->label('Teks tombol')->placeholder('Konsultasi via WhatsApp'),
                            Textarea::make('footer_note')->label('Teks singkat di footer')->rows(2),
                        ]),
                        Tab::make('SEO & Analitik')->icon(Heroicon::OutlinedMagnifyingGlass)->schema([
                            Section::make('Tampilan di Google & media sosial')->schema([
                                TextInput::make('seo_title')->label('Judul halaman (title)')->maxLength(70)
                                    ->helperText('Ideal 50–60 karakter. Kosongkan untuk otomatis "Nama — Tagline".'),
                                Textarea::make('seo_description')->label('Deskripsi (meta description)')->rows(3)->maxLength(320)
                                    ->helperText('Ideal 140–160 karakter. Muncul di bawah judul di hasil Google.'),
                                TextInput::make('seo_keywords')->label('Kata kunci (opsional)'),
                                Fields::image('og_image', 'seo', ['1,91:1' => '1.91:1'])->label('Gambar saat dibagikan (Open Graph)')
                                    ->imageAspectRatio('1.91:1')
                                    ->helperText('Ukuran ideal 1200×630 px. Muncul saat link dibagikan ke WhatsApp/Facebook.'),
                            ]),
                            Section::make('Data bisnis (JSON-LD)')->columns(3)->schema([
                                TextInput::make('price_range')->label('Kisaran harga')->placeholder('$$')->maxLength(10),
                                TextInput::make('rating_value')->label('Rating rata-rata')->numeric()->minValue(1)->maxValue(5)->step(0.1),
                                TextInput::make('rating_count')->label('Jumlah ulasan')->numeric()->minValue(0),
                            ]),
                            Section::make('Google Analytics 4')->schema([
                                TextInput::make('ga4_id')->label('Measurement ID')->placeholder('G-XXXXXXXXXX')
                                    ->regex('/^G-[A-Z0-9]+$/i')
                                    ->validationMessages(['regex' => 'Format ID harus seperti G-ABC123XYZ.'])
                                    ->helperText('Kosongkan bila belum memakai GA4. Klik WhatsApp dan kirim formulir otomatis tercatat sebagai event.'),
                            ]),
                        ]),
                    ]),
            ]);
    }

    public function content(Schema $schema): Schema
    {
        return $schema->components([
            Form::make([EmbeddedSchema::make('form')])
                ->id('form')
                ->livewireSubmitHandler('save')
                ->footer([
                    Actions::make([
                        Action::make('save')->label('Simpan pengaturan')->submit('save')->keyBindings(['mod+s']),
                    ])->sticky(),
                ]),
        ]);
    }

    public function save(): void
    {
        $data = $this->form->getState();

        $settings = SiteSetting::current();
        $settings->fill($data)->save();

        $this->form->model($settings)->saveRelationships();

        Notification::make()->success()->title('Pengaturan tersimpan')->body('Perubahan langsung tampil di situs.')->send();
    }

    public static function extractEmbedSrc(?string $value): ?string
    {
        if (blank($value)) {
            return null;
        }

        if (preg_match('/src=["\']([^"\']+)["\']/i', $value, $m)) {
            return html_entity_decode($m[1]);
        }

        return trim($value);
    }
}
