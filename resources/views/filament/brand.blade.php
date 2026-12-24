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
    <span class="brand-logo">
        <span class="brand-logo__mark">
            <svg viewBox="0 0 40 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">
                <path d="M3 17 20 3l17 14"/>
                <path d="M9 13v20h22V13"/>
                <path d="M16.5 33v-8.5h7V33" opacity=".6"/>
            </svg>
        </span>
        <span class="brand-logo__name">{{ $name }}</span>
    </span>
@endif
