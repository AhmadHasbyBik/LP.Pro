<?php

namespace App\Providers;

use App\Support\SiteContent;
use Carbon\CarbonImmutable;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Middleware\TrustProxies;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\View;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use Throwable;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureTrustedProxies();
        $this->configureRateLimiting();
        $this->shareSeoWithRootView();
    }

    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        // Aman untuk MySQL/MariaDB lama yang umum di shared hosting.
        Schema::defaultStringLength(191);

        DB::prohibitDestructiveCommands(app()->isProduction());

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(10)->letters()->numbers()
            : null,
        );
    }

    /**
     * Bila situs di belakang Cloudflare/proxy, isi TRUSTED_PROXIES di .env agar
     * IP pengunjung asli yang dipakai (batas kirim formulir tidak tercampur).
     */
    protected function configureTrustedProxies(): void
    {
        $proxies = config('app.trusted_proxies');

        if (filled($proxies)) {
            TrustProxies::at($proxies === '*' ? '*' : array_map('trim', explode(',', (string) $proxies)));
        }
    }

    protected function configureRateLimiting(): void
    {
        // Formulir kontak: maks. 3 kiriman/menit dan 15/hari per alamat IP.
        RateLimiter::for('contact', function (Request $request) {
            $tooMany = fn () => back()
                ->withErrors(['message' => __('Terlalu banyak pesan terkirim dari perangkat ini. Silakan coba lagi nanti atau hubungi kami via WhatsApp.')])
                ->withInput();

            return [
                Limit::perMinute(3)->by('contact-m:'.$request->ip())->response($tooMany),
                Limit::perDay(15)->by('contact-d:'.$request->ip())->response($tooMany),
            ];
        });
    }

    /**
     * Data SEO dirender langsung di app.blade.php (title, meta, OG, JSON-LD)
     * agar terbaca crawler tanpa JavaScript.
     */
    protected function shareSeoWithRootView(): void
    {
        View::composer('app', function ($view) {
            try {
                $content = SiteContent::get();
            } catch (Throwable) {
                $content = null;
            }

            $view->with('siteContent', $content);
        });
    }
}
