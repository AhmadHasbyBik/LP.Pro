@php
    $c = $siteContent ?? null;
    $site = $c['site'] ?? [];
    $inggris = \App\Support\Lokal::inggris();
    $seo = $c['seo'] ?? [];
    $title = $seo['title'] ?? config('app.name');
    $description = $seo['description'] ?? '';
    $canonical = url('/');
    $ogImage = ! empty($seo['image']) ? url($seo['image']) : null;
    $heroImage = $c['hero']['image'] ?? null;

    $jsonLd = [];
    if ($c) {
        $business = array_filter([
            '@context' => 'https://schema.org',
            '@type' => 'MedicalClinic',
            '@id' => $canonical.($inggris ? '#business' : '#bisnis'),
            'name' => $site['name'] ?? null,
            'description' => $description ?: null,
            'slogan' => $site['tagline'] ?? null,
            'url' => $canonical,
            'image' => $ogImage,
            'logo' => ! empty($site['logo']['src']) ? url($site['logo']['src']) : null,
            'telephone' => $site['phone'] ?? $site['whatsapp'] ?? null,
            'email' => $site['email'] ?? null,
            'priceRange' => $seo['priceRange'] ?? null,
            'areaServed' => $site['serviceArea'] ?? null,
            'openingHours' => $site['openingHours'] ?? null,
            'hasMap' => $site['mapsUrl'] ?? null,
            'address' => ! empty($site['address']) ? array_filter([
                '@type' => 'PostalAddress',
                'streetAddress' => $site['address'],
                'addressLocality' => $site['city'] ?? null,
                'addressRegion' => $seo['province'] ?? null,
                'postalCode' => $seo['postalCode'] ?? null,
                'addressCountry' => $inggris ? config('situs.negara') : 'ID',
            ]) : null,
            'geo' => ! empty($seo['latitude']) ? [
                '@type' => 'GeoCoordinates',
                'latitude' => $seo['latitude'],
                'longitude' => $seo['longitude'],
            ] : null,
            'sameAs' => collect($site['socials'] ?? [])->pluck('url')->values()->all() ?: null,
            'aggregateRating' => ! empty($site['rating']) ? [
                '@type' => 'AggregateRating',
                'ratingValue' => $site['rating']['value'],
                'reviewCount' => $site['rating']['count'] ?: count($c['testimonials'] ?? []),
                'bestRating' => 5,
            ] : null,
            'makesOffer' => collect($c['services'] ?? [])->map(fn ($s) => array_filter([
                '@type' => 'Offer',
                'itemOffered' => ['@type' => 'Service', 'name' => $s['title'], 'description' => $s['summary']],
                'priceSpecification' => $s['priceFrom'] ? [
                    '@type' => 'PriceSpecification',
                    'minPrice' => $s['priceFrom'],
                    'priceCurrency' => $inggris ? config('situs.kode_uang') : 'IDR',
                ] : null,
            ]))->values()->all() ?: null,
        ]);
        $jsonLd[] = $business;

        if (! empty($c['faqs'])) {
            $jsonLd[] = [
                '@context' => 'https://schema.org',
                '@type' => 'FAQPage',
                'mainEntity' => collect($c['faqs'])->map(fn ($f) => [
                    '@type' => 'Question',
                    'name' => $f['question'],
                    'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f['answer']],
                ])->values()->all(),
            ];
        }
    }
@endphp
<!DOCTYPE html>
<html lang="{{ $inggris ? 'en' : 'id' }}"@if ($inggris) data-uang="{{ \App\Support\Lokal::simbolUang() }}"@endif>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        <meta name="theme-color" content="#FCF9F8">
        <meta name="color-scheme" content="light">

        {{-- SEO: dirender server-side dari Pengaturan Situs --}}
        <title inertia>{{ $title }}</title>
        <meta name="description" content="{{ $description }}">
        @if (! empty($seo['keywords']))
            <meta name="keywords" content="{{ $seo['keywords'] }}">
        @endif
        <link rel="canonical" href="{{ $canonical }}">
        <meta name="robots" content="{{ app()->isProduction() ? 'index, follow, max-image-preview:large' : 'noindex, nofollow' }}">

        <meta property="og:type" content="website">
        <meta property="og:locale" content="{{ $inggris ? 'en_US' : 'id_ID' }}">
        <meta property="og:site_name" content="{{ $site['name'] ?? config('app.name') }}">
        <meta property="og:title" content="{{ $title }}">
        <meta property="og:description" content="{{ $description }}">
        <meta property="og:url" content="{{ $canonical }}">
        @if ($ogImage)
            <meta property="og:image" content="{{ $ogImage }}">
            @if (! empty($seo['imageWidth']))
                <meta property="og:image:width" content="{{ $seo['imageWidth'] }}">
                <meta property="og:image:height" content="{{ $seo['imageHeight'] }}">
            @endif
            <meta property="og:image:alt" content="{{ $site['name'] ?? '' }}">
        @endif
        <meta name="twitter:card" content="summary_large_image">
        <meta name="twitter:title" content="{{ $title }}">
        <meta name="twitter:description" content="{{ $description }}">
        @if ($ogImage)
            <meta name="twitter:image" content="{{ $ogImage }}">
        @endif

        @foreach ($jsonLd as $ld)
            <script type="application/ld+json">{!! json_encode($ld, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) !!}</script>
        @endforeach

        @if (! empty($seo['faviconUrl']))
            <link rel="icon" href="{{ $seo['faviconUrl'] }}" @if (str_ends_with($seo['faviconUrl'], '.svg')) type="image/svg+xml" @endif>
        @else
            <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        @endif
        <link rel="icon" href="/favicon.ico" sizes="32x32">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <link rel="sitemap" type="application/xml" href="/sitemap.xml">

        {{-- Font self-host: preload agar teks tidak "melompat" --}}
        <link rel="preload" href="/fonts/playfair-display-latin-normal.woff2" as="font" type="font/woff2" crossorigin>
        <link rel="preload" href="/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossorigin>
        <link rel="preload" href="/fonts/playfair-display-latin-italic.woff2" as="font" type="font/woff2" crossorigin>
        @if ($heroImage)
            <link rel="preload" as="image" href="{{ $heroImage['src'] }}"
                @if ($heroImage['srcset']) imagesrcset="{{ $heroImage['srcset'] }}" imagesizes="(min-width: 1024px) 28vw, 80vw" @endif
                fetchpriority="high">
        @endif

        <style>html{background:#FCF9F8}</style>

        @if (! empty($site['ga4Id']))
            {{-- GA4 dimuat setelah halaman siap agar tidak memperlambat --}}
            <script>
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', @json($site['ga4Id']), { anonymize_ip: true });
                window.addEventListener('load', function () {
                    setTimeout(function () {
                        var s = document.createElement('script');
                        s.async = true;
                        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(@json($site['ga4Id']));
                        document.head.appendChild(s);
                    }, 1500);
                });
            </script>
        @endif

        @if ($inggris)
            {{-- Kamus teks halaman publik untuk edisi Inggris --}}
            <script>window.__TEKS__ = @json(\App\Support\Lokal::teksSitus());</script>
        @endif

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head />
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />

        {{-- Cadangan tanpa JavaScript: konten inti tetap terbaca --}}
        @if ($c)
            <noscript>
                <main style="max-width:48rem;margin:0 auto;padding:2rem;font-family:Georgia,serif;color:#22121B">
                    <h1>{{ $c['hero']['title'] ?? $site['name'] }}</h1>
                    <p>{{ $c['hero']['subtitle'] ?? $description }}</p>
                    <h2>{{ __('Perawatan') }}</h2>
                    <ul>
                        @foreach ($c['services'] ?? [] as $s)
                            <li><strong>{{ $s['title'] }}</strong>: {{ $s['summary'] }}</li>
                        @endforeach
                    </ul>
                    <h2>{{ __('Kontak') }}</h2>
                    <p>
                        @if (! empty($site['whatsappNumber']))<a href="https://wa.me/{{ $site['whatsappNumber'] }}">WhatsApp {{ $site['whatsapp'] }}</a><br>@endif
                        @if (! empty($site['email'])){{ $site['email'] }}<br>@endif
                        {{ $site['address'] ?? '' }}
                    </p>
                </main>
            </noscript>
        @endif
    </body>
</html>
