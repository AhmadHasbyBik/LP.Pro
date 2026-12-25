{{-- Kelopak seruni dari logo, dibuat besar dan lembut --}}
<svg viewBox="0 0 320 190" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true" class="adm-art">
    @for ($i = 0; $i < 12; $i++)
        <ellipse cx="200" cy="52" rx="15" ry="35" transform="rotate({{ $i * 30 }} 200 95)" class="{{ $i % 2 ? 'adm-art-petal' : 'adm-art-petal-2' }}"/>
    @endfor
    <circle cx="200" cy="95" r="10" class="adm-art-core"/>
    <circle cx="200" cy="95" r="90" opacity=".25" stroke-dasharray="2 7"/>
    <circle cx="70" cy="46" r="5" class="adm-art-core" opacity=".5"/><circle cx="296" cy="150" r="7" class="adm-art-petal"/>
</svg>
