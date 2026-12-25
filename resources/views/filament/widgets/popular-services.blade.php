<x-filament-widgets::widget class="adm-fill">
    <x-filament::section heading="Perawatan paling diminati" description="Dari formulir, 90 hari terakhir">
        @if ($rows->isEmpty())
            <p class="adm-empty">Peringkat muncul setelah ada pesan masuk.</p>
        @else
            <ol class="adm-rank">
                @foreach ($rows as $label => $total)
                    <li>
                        <span class="adm-rank-label">{{ $label }}</span>
                        <span class="adm-rank-total">{{ $total }}<span class="sr-only"> pesan</span></span>
                        <span class="adm-bar" aria-hidden="true"><i style="width: {{ round($total / $max * 100) }}%"></i></span>
                    </li>
                @endforeach
            </ol>
        @endif
    </x-filament::section>
</x-filament-widgets::widget>
