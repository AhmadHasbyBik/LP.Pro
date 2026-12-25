<x-filament-widgets::widget class="adm-fill">
    <x-filament::section :heading="__('Tipe unit paling diminati')" :description="__('Dari formulir, 90 hari terakhir')">
        @if ($rows->isEmpty())
            <p class="adm-empty">{{ __('Peringkat muncul setelah ada pesan masuk.') }}</p>
        @else
            <ol class="adm-rank">
                @foreach ($rows as $label => $total)
                    <li>
                        <span class="adm-rank-label">{{ $label }}</span>
                        <span class="adm-rank-total">{{ $total }}<span class="sr-only"> {{ __('pesan') }}</span></span>
                        <span class="adm-bar" aria-hidden="true"><i style="width: {{ round($total / $max * 100) }}%"></i></span>
                    </li>
                @endforeach
            </ol>
        @endif
    </x-filament::section>
</x-filament-widgets::widget>
