@php
    try {
        $setting = \App\Models\SiteSetting::current();
    } catch (\Throwable) {
        $setting = null;
    }
    $name = $setting?->site_name ?: config('app.name');
@endphp
@if ($setting?->logo)
    <img src="{{ \App\Support\ResponsiveImage::url($setting->logo) }}" alt="{{ $name }}" style="height: 2.25rem; width: auto;">
@else
    <span class="seruni-brand">
        <svg viewBox="0 0 40 40" aria-hidden="true" class="seruni-brand__mark" fill="none" stroke="currentColor" stroke-width="2">
            @for ($i = 0; $i < 8; $i++)
                <ellipse cx="20" cy="10.5" rx="4.2" ry="8" transform="rotate({{ $i * 45 }} 20 20)" opacity="{{ $i % 2 ? '.55' : '1' }}"/>
            @endfor
            <circle cx="20" cy="20" r="3.2" fill="currentColor" stroke="none"/>
        </svg>
        <span class="seruni-brand__name">{{ $name }}</span>
    </span>
@endif
