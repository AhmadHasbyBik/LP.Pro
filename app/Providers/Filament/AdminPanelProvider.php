<?php

namespace App\Providers\Filament;

use App\Filament\Pages\Dashboard;
use App\Filament\Widgets\LatestMessages;
use App\Filament\Widgets\MessagesChart;
use App\Filament\Widgets\PopularServices;
use App\Filament\Widgets\SiteChecklist;
use App\Filament\Widgets\SiteOverview;
use App\Filament\Widgets\WelcomeBanner;
use App\Models\SiteSetting;
use Filament\FontProviders\LocalFontProvider;
use Filament\Http\Middleware\Authenticate;
use Filament\Http\Middleware\AuthenticateSession;
use Filament\Http\Middleware\DisableBladeIconComponents;
use Filament\Http\Middleware\DispatchServingFilamentEvent;
use Filament\Navigation\NavigationGroup;
use Filament\Panel;
use Filament\PanelProvider;
use Filament\Support\Colors\Color;
use Filament\Support\Enums\Width;
use Filament\View\PanelsRenderHook;
use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\Facades\Blade;
use Illuminate\View\Middleware\ShareErrorsFromSession;
use Throwable;

class AdminPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        return $panel
            ->default()
            ->id('admin')
            ->path('admin')
            ->login()
            ->profile(isSimple: false)
            ->passwordReset()
            ->colors([
                // Hijau pinus brand Taman Rasamala
                'primary' => [
                    50 => '#eef5f0',
                    100 => '#d6e8dc',
                    200 => '#aed1bb',
                    300 => '#7fb393',
                    400 => '#4f9170',
                    500 => '#2e7553',
                    600 => '#235e43',
                    700 => '#1d4b37',
                    800 => '#183c2d',
                    900 => '#132f24',
                    950 => '#0a1510',
                ],
                'gray' => Color::Stone,
                'success' => Color::hex('#2E7553'),
                'warning' => Color::hex('#D9942A'),
            ])
            ->font('Plus Jakarta Sans Variable', provider: LocalFontProvider::class)
            ->viteTheme('resources/css/filament/admin/theme.css')
            ->brandName(fn () => static::siteName())
            ->brandLogo(fn () => view('filament.brand'))
            ->brandLogoHeight('2.25rem')
            ->favicon(asset('favicon.svg'))
            ->sidebarCollapsibleOnDesktop()
            ->maxContentWidth(Width::SevenExtraLarge)
            ->unsavedChangesAlerts()
            ->navigationGroups([
                NavigationGroup::make(__('Konten Halaman'))->collapsible(false),
                NavigationGroup::make(__('Kotak Masuk')),
                NavigationGroup::make(__('Pengaturan')),
            ])
            ->renderHook(
                PanelsRenderHook::USER_MENU_BEFORE,
                fn () => Blade::render(<<<'BLADE'
                    <x-filament::button tag="a" href="{{ url('/') }}" target="_blank" rel="noopener"
                        color="gray" size="sm" outlined icon="heroicon-m-arrow-top-right-on-square" icon-position="after">
                        {{ __('Lihat Situs') }}
                    </x-filament::button>
                BLADE),
            )
            ->renderHook(
                PanelsRenderHook::AUTH_LOGIN_FORM_AFTER,
                fn () => Blade::render('<p class="brand-login-note">{{ __("Panel pengelola situs") }} {{ $name }}</p>', ['name' => static::siteName()]),
            )
            ->discoverResources(in: app_path('Filament/Resources'), for: 'App\Filament\Resources')
            ->discoverPages(in: app_path('Filament/Pages'), for: 'App\Filament\Pages')
            ->pages([
                Dashboard::class,
            ])
            ->widgets([
                WelcomeBanner::class,
                SiteOverview::class,
                MessagesChart::class,
                PopularServices::class,
                LatestMessages::class,
                SiteChecklist::class,
            ])
            ->middleware([
                DisableBladeIconComponents::class,
                EncryptCookies::class,
                AddQueuedCookiesToResponse::class,
                StartSession::class,
                ShareErrorsFromSession::class,
                PreventRequestForgery::class,
                AuthenticateSession::class,
                SubstituteBindings::class,
                DispatchServingFilamentEvent::class,
            ])
            ->authMiddleware([
                Authenticate::class,
            ]);
    }

    public static function siteName(): string
    {
        try {
            return SiteSetting::current()->site_name ?: config('app.name');
        } catch (Throwable) {
            return config('app.name');
        }
    }
}
