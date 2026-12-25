<x-filament-widgets::widget>
    <section class="adm-banner">
        <div class="adm-banner-body">
            <p class="adm-eyebrow">{{ $date }}</p>
            <h1 class="adm-banner-title">{{ $greeting }}@if ($name), <em>{{ $name }}</em>@endif</h1>
            <p class="adm-banner-lead">
                @if ($unread > 0)
                    Ada <strong>{{ $unread }} pesan</strong> yang belum dibaca. Calon pelanggan biasanya memilih yang membalas lebih dulu.
                @else
                    Semua pesan sudah dibaca. Waktu yang pas untuk memperbarui foto atau isi situs.
                @endif
            </p>
            <div class="adm-banner-actions">
                <x-filament::button tag="a" :href="$messagesUrl" icon="heroicon-m-inbox">Buka pesan</x-filament::button>
                <a href="{{ $photoUrl }}" class="adm-ghost">Tambah foto kawasan</a>
                <a href="{{ $heroUrl }}" class="adm-ghost">Ubah hero</a>
            </div>
        </div>
        @include('filament.widgets.banner-art')
    </section>
</x-filament-widgets::widget>
