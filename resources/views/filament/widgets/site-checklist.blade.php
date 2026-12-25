<x-filament-widgets::widget class="adm-fill">
    <x-filament::section heading="Kelengkapan situs" :description="$done.' dari '.count($items).' bagian terisi'">
        <div class="adm-bar adm-bar-lg" role="img" aria-label="Kelengkapan {{ $percent }} persen"><i style="width: {{ $percent }}%"></i></div>
        <ul class="adm-check">
            @foreach ($items as $label => $ok)
                <li @class(['is-done' => $ok])>
                    <x-filament::icon :icon="$ok ? 'heroicon-m-check-circle' : 'heroicon-o-exclamation-circle'" />
                    <span>{{ $label }}</span>
                    @unless ($ok)
                        <a href="{{ $settingsUrl }}" aria-label="Lengkapi {{ $label }}">Lengkapi</a>
                    @endunless
                </li>
            @endforeach
        </ul>
    </x-filament::section>
</x-filament-widgets::widget>
