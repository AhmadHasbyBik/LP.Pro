import { ArrowUp } from 'lucide-react';
import { trackWhatsapp } from '@/lib/analytics';
import { INGGRIS, bagian, tr } from '@/lib/i18n';
import { whatsappUrl } from '@/lib/utils';
import type { Service, Site } from '@/types';
import { NAV_ITEMS } from './navbar';
import { Logo, RoofMark, SocialIcon } from './primitives';

export function Footer({ site, services }: { site: Site; services: Service[] }) {
    const year = new Date().getFullYear();
    const wa = whatsappUrl(site.whatsappNumber, site.whatsappMessage);

    return (
        <footer className="siteplan-light relative overflow-hidden bg-night-950 text-stone-300">
            <div className="container-x relative pt-20 sm:pt-28">
                <div className="grid gap-12 border-b border-stone-50/10 pb-16 md:grid-cols-2 lg:grid-cols-12">
                    <div className="md:col-span-2 lg:col-span-3">
                        <Logo name={site.name} image={site.logoLight} tone="light" />
                        {site.footerNote && <p className="mt-6 max-w-sm leading-relaxed text-stone-400">{site.footerNote}</p>}
                        {site.socials.length > 0 && (
                            <div className="mt-8 flex gap-2">
                                {site.socials.map((s) => (
                                    <a key={s.key} href={s.url} target="_blank" rel="noopener" aria-label={s.label} className="grid size-11 place-items-center rounded-xl ring-1 ring-stone-50/15 transition-colors hover:bg-sun-400 hover:text-night-950">
                                        <SocialIcon name={s.key} className="size-[1.1rem]" />
                                    </a>
                                ))}
                            </div>
                        )}
                    </div>

                    <nav aria-label={tr('Tautan footer')} className="lg:col-span-2 lg:col-start-5">
                        <h2 className="text-xs font-semibold tracking-[0.16em] text-sun-300 uppercase">{tr('Jelajahi')}</h2>
                        <ul className="mt-5 space-y-3">
                            {[...NAV_ITEMS, { id: 'kontak', label: tr('Kontak') }].map((item) => (
                                <li key={item.id}>
                                    <a href={`#${item.id}`} className="transition-colors hover:text-stone-50">
                                        {item.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <div className="lg:col-span-3">
                        <h2 className="text-xs font-semibold tracking-[0.16em] text-sun-300 uppercase">{tr('Tipe unit')}</h2>
                        <ul className="mt-5 space-y-3">
                            {services.map((s) => (
                                <li key={s.id}>
                                    <a href={`#${bagian('tipe-unit')}`} className="transition-colors hover:text-stone-50">
                                        {s.title}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="lg:col-span-3">
                        <h2 className="text-xs font-semibold tracking-[0.16em] text-sun-300 uppercase">{tr('Kantor pemasaran')}</h2>
                        <address className="mt-5 space-y-3 not-italic">
                            {site.address && (
                                <p>
                                    {site.address}
                                    {site.city ? `, ${site.city}` : ''}
                                </p>
                            )}
                            {wa && (
                                <p>
                                    <a href={wa} target="_blank" rel="noopener" onClick={() => trackWhatsapp('footer')} className="hover:text-stone-50">
                                        WA {site.whatsapp}
                                    </a>
                                </p>
                            )}
                            {site.email && (
                                <p>
                                    <a href={`mailto:${site.email}`} className="hover:text-stone-50">
                                        {site.email}
                                    </a>
                                </p>
                            )}
                            {site.openingHours && <p className="text-stone-400">{site.openingHours}</p>}
                        </address>
                    </div>
                </div>

                {/* Wordmark raksasa sebagai penutup */}
                <div aria-hidden className="relative flex items-end gap-[2vw] overflow-hidden pt-10 select-none">
                    <RoofMark className="h-[11vw] w-auto shrink-0 text-sun-400 lg:h-[9rem]" />
                    <p className="text-[clamp(3.5rem,15vw,13.5rem)] leading-[0.8] font-extrabold tracking-[-0.065em] whitespace-nowrap text-stone-50/90">{site.name.split(' ').at(INGGRIS ? 0 : -1)}</p>
                </div>

                <div className="flex flex-col gap-4 border-t border-stone-50/10 py-8 text-sm text-stone-500 sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        © {year} {site.name}{tr('. Seluruh hak cipta dilindungi.')}
                    </p>
                    <div className="flex items-center gap-6">
                        <a href="/sitemap.xml" className="hover:text-stone-300">
                            Sitemap
                        </a>
                        <a href={`#${bagian('beranda')}`} className="group inline-flex items-center gap-2 hover:text-stone-300">
                            {tr('Kembali ke atas')}{' '}<ArrowUp className="size-4 transition-transform group-hover:-translate-y-0.5" aria-hidden />
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
