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
    <span class="lawang-brand">
        <svg viewBox="0 0 32 40" aria-hidden="true" class="lawang-brand__mark">
            <path d="M3 39V16C3 8.8 8.8 3 16 3s13 5.8 13 13v23" fill="none" stroke="currentColor" stroke-width="2.4"/>
            <path d="M10 39V19a6 6 0 0 1 12 0v20" fill="none" stroke="currentColor" stroke-width="2.4" opacity=".55"/>
        </svg>
        <span class="lawang-brand__name">{{ $name }}</span>
    </span>
@endif
