<?php

namespace App\Support;

use App\Models\Faq;
use App\Models\Hero;
use App\Models\PortfolioItem;
use App\Models\ProcessStep;
use App\Models\Service;
use App\Models\SiteSetting;
use App\Models\Stat;
use App\Models\Testimonial;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

/**
 * Semua konten halaman publik dalam satu array, di-cache permanen
 * dan dibersihkan otomatis oleh ContentObserver saat admin menyimpan.
 */
class SiteContent
{
    public const CACHE_KEY = 'site-content.v1';

    public static function get(): array
    {
        return Cache::rememberForever(static::CACHE_KEY, fn () => static::build());
    }

    public static function flush(): void
    {
        Cache::forget(static::CACHE_KEY);
    }

    public static function build(): array
    {
        $s = SiteSetting::current();

        $services = Service::query()->visible()->get();
        $portfolio = PortfolioItem::query()->visible()->get();

        return [
            'site' => [
                'name' => $s->site_name,
                'tagline' => $s->tagline,
                'businessType' => $s->business_type,
                'serviceArea' => $s->service_area,
                'logo' => $s->responsiveImage('logo', $s->site_name),
                'logoLight' => $s->responsiveImage('logo_light', $s->site_name),
                'whatsapp' => $s->whatsapp,
                'whatsappNumber' => $s->whatsappNumber(),
                'whatsappMessage' => $s->whatsapp_message ?: __('Halo ').$s->site_name.__(', saya ingin konsultasi.'),
                'email' => $s->email,
                'phone' => $s->phone,
                'address' => $s->address,
                'city' => $s->city,
                'openingHours' => $s->opening_hours,
                'mapsUrl' => $s->maps_url,
                'mapsEmbedUrl' => $s->maps_embed_url,
                'socials' => collect([
                    'instagram' => 'Instagram',
                    'facebook' => 'Facebook',
                    'tiktok' => 'TikTok',
                    'youtube' => 'YouTube',
                    'linkedin' => 'LinkedIn',
                    'pinterest' => 'Pinterest',
                ])->filter(fn ($label, $key) => filled($s->{$key}))
                    ->map(fn ($label, $key) => ['key' => $key, 'label' => $label, 'url' => $s->{$key}])
                    ->values()->all(),
                'about' => [
                    'eyebrow' => $s->about_eyebrow,
                    'title' => $s->about_title,
                    'body' => $s->about_body,
                    'image' => $s->responsiveImage('about_image', __('Tentang ').$s->site_name),
                    'imageSecondary' => $s->responsiveImage('about_image_secondary', __('Detail ruang ').$s->site_name),
                    'values' => array_values($s->about_values ?? []),
                    'foundedYear' => $s->founded_year,
                ],
                'cta' => [
                    'title' => $s->cta_title,
                    'body' => $s->cta_body,
                    'buttonLabel' => $s->cta_button_label ?: __('Konsultasi via WhatsApp'),
                ],
                'footerNote' => $s->footer_note,
                'rating' => $s->rating_value ? ['value' => $s->rating_value, 'count' => $s->rating_count] : null,
                'ga4Id' => $s->ga4_id,
            ],
            'hero' => ($hero = Hero::query()->visible()->first()) ? [
                'eyebrow' => $hero->eyebrow,
                'title' => $hero->title,
                'highlight' => $hero->highlight,
                'subtitle' => $hero->subtitle,
                'primaryCta' => ['label' => $hero->primary_cta_label, 'url' => $hero->primary_cta_url],
                'secondaryCta' => ['label' => $hero->secondary_cta_label, 'url' => $hero->secondary_cta_url],
                'image' => $hero->responsiveImage('image', $hero->image_alt ?: $hero->title),
                'imageSecondary' => $hero->responsiveImage('image_secondary', $hero->image_alt ?: $hero->title),
                'trust' => ['label' => $hero->trust_label, 'value' => $hero->trust_value],
            ] : null,
            'stats' => Stat::query()->visible()->get()->map(fn (Stat $stat) => [
                'id' => $stat->id,
                'prefix' => $stat->prefix,
                'value' => $stat->value,
                'decimals' => fmod((float) $stat->value, 1.0) === 0.0 ? 0 : 1,
                'suffix' => $stat->suffix,
                'label' => $stat->label,
                'description' => $stat->description,
            ])->all(),
            'services' => $services->map(fn (Service $service) => [
                'id' => $service->id,
                'slug' => $service->slug,
                'title' => $service->title,
                'icon' => $service->icon,
                'summary' => $service->summary,
                'description' => $service->description,
                'features' => array_values(array_filter($service->features ?? [])),
                'priceFrom' => $service->price_from,
                'priceUnit' => $service->price_unit,
                'priceNote' => $service->price_note,
                'image' => $service->responsiveImage('image', $service->title),
                'featured' => $service->is_featured,
            ])->all(),
            'process' => ProcessStep::query()->visible()->get()->map(fn (ProcessStep $step) => [
                'id' => $step->id,
                'title' => $step->title,
                'description' => $step->description,
                'duration' => $step->duration,
            ])->all(),
            'portfolio' => [
                'categories' => $portfolio->pluck('category')->unique()->values()->all(),
                'items' => $portfolio->map(fn (PortfolioItem $item) => [
                    'id' => $item->id,
                    'title' => $item->title,
                    'category' => $item->category,
                    'location' => $item->location,
                    'year' => $item->year,
                    'description' => $item->description,
                    'image' => $item->responsiveImage('image', $item->title.($item->location ? ' — '.$item->location : '')),
                ])->all(),
            ],
            'testimonials' => Testimonial::query()->visible()->get()->map(fn (Testimonial $t) => [
                'id' => $t->id,
                'name' => $t->name,
                'role' => $t->role,
                'quote' => $t->quote,
                'rating' => $t->rating,
                'project' => $t->project,
                'avatar' => $t->responsiveImage('avatar', $t->name),
            ])->all(),
            'faqs' => Faq::query()->visible()->get()->map(fn (Faq $faq) => [
                'id' => $faq->id,
                'question' => $faq->question,
                'answer' => $faq->answer,
            ])->all(),
            'seo' => static::seo($s),
        ];
    }

    /**
     * Data SEO untuk template Blade (dibaca crawler tanpa JavaScript).
     */
    protected static function seo(SiteSetting $s): array
    {
        $title = $s->seo_title ?: trim($s->site_name.($s->tagline ? ' — '.$s->tagline : ''));
        $description = $s->seo_description ?: Str::limit(strip_tags((string) $s->about_body), 155);
        $og = $s->responsiveImage('og_image') ?? $s->responsiveImage('about_image');

        return [
            'title' => $title,
            'description' => $description,
            'keywords' => $s->seo_keywords,
            'image' => $og ? ($og['srcset'] ? ResponsiveImage::url(ResponsiveImage::variantPath($s->og_image ?: $s->about_image)) : $og['src']) : null,
            'imageWidth' => $og['width'] ?? null,
            'imageHeight' => $og['height'] ?? null,
            'faviconUrl' => $s->favicon ? ResponsiveImage::url($s->favicon) : null,
            'priceRange' => $s->price_range,
            'province' => $s->province,
            'postalCode' => $s->postal_code,
            'latitude' => $s->latitude,
            'longitude' => $s->longitude,
        ];
    }
}
