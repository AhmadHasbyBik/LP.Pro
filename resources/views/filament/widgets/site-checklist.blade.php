<x-filament-widgets::widget class="adm-fill">
    <x-filament::section :heading="__('Kelengkapan situs')" :description="__(':done dari :total bagian terisi', ['done' => $done, 'total' => count($items)])">
        <div class="adm-bar adm-bar-lg" role="img" aria-label="{{ __('Kelengkapan :persen persen', ['persen' => $percent]) }}"><i style="width: {{ $percent }}%"></i></div>
        <ul class="adm-check">
            @foreach ($items as $label => $ok)
                <li @class(['is-done' => $ok])>
                    <x-filament::icon :icon="$ok ? 'heroicon-m-check-circle' : 'heroicon-o-exclamation-circle'" />
                    <span>{{ $label }}</span>
                    @unless ($ok)
                        <a href="{{ $settingsUrl }}" aria-label="{{ __('Lengkapi :bagian', ['bagian' => $label]) }}">{{ __('Lengkapi') }}</a>
                    @endunless
                </li>
            @endforeach
        </ul>
    </x-filament::section>
</x-filament-widgets::widget>
