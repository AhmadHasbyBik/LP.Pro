import { ArrowUpRight, Calculator } from 'lucide-react';
import { trackWhatsapp } from '@/lib/analytics';
import { isUnitPrice, PILIH_UNIT_EVENT } from '@/lib/kpr';
import { cn, formatHarga, whatsappUrl } from '@/lib/utils';
import type { Service, Site } from '@/types';
import { Img, Reveal, SectionLabel, ServiceIcon, WhatsappIcon, WordReveal } from './primitives';

function pilihUnit(service: Service) {
    window.dispatchEvent(new CustomEvent(PILIH_UNIT_EVENT, { detail: service.id }));
    document.getElementById('simulasi')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

function Price({ service, tone = 'dark' }: { service: Service; tone?: 'dark' | 'light' }) {
    return (
        <div>
            <p className={cn('text-xs font-semibold tracking-[0.14em] uppercase', tone === 'dark' ? 'text-stone-500' : 'text-stone-300')}>
                {service.priceFrom ? 'Harga mulai' : 'Harga'}
            </p>
            <p className={cn('mt-1 text-[1.75rem] leading-none font-bold tracking-[-0.04em] whitespace-nowrap', tone === 'dark' ? 'text-stone-900' : 'text-stone-50')}>
                {service.priceFrom ? formatHarga(service.priceFrom) : 'Hubungi kami'}
                {service.priceFrom && service.priceUnit && service.priceUnit.trim() !== '/unit' && (
                    <span className={cn('ml-1 text-sm font-medium tracking-normal', tone === 'dark' ? 'text-stone-500' : 'text-stone-300')}>{service.priceUnit}</span>
                )}
            </p>
            {service.priceNote && <p className={cn('mt-1.5 text-xs', tone === 'dark' ? 'text-stone-500' : 'text-stone-400')}>{service.priceNote}</p>}
        </div>
    );
}

function Actions({ service, site, tone = 'dark' }: { service: Service; site: Site; tone?: 'dark' | 'light' }) {
    const message = `Halo ${site.name}, saya tertarik dengan *${service.title}*. Boleh minta brosur & info unit yang tersedia?`;
    const url = whatsappUrl(site.whatsappNumber, message) ?? '#kontak';
    const canSimulate = isUnitPrice(service);
    return (
        <div className="flex shrink-0 items-center gap-2">
            {canSimulate && (
                <button
                    type="button"
                    onClick={() => pilihUnit(service)}
                    className={cn(
                        'inline-flex items-center gap-2 rounded-xl py-2.5 pr-3.5 pl-3 text-sm font-semibold transition-colors duration-300',
                        tone === 'dark' ? 'bg-pine-50 text-pine-700 ring-1 ring-pine-100 hover:bg-pine-100' : 'bg-stone-50/10 text-stone-50 ring-1 ring-stone-50/20 hover:bg-stone-50/20',
                    )}
                >
                    <Calculator className="size-4" aria-hidden />
                    Simulasi<span className="sr-only"> KPR {service.title}</span>
                </button>
            )}
            <a
                href={url}
                target="_blank"
                rel="noopener"
                onClick={() => trackWhatsapp('service_card', { service: service.title })}
                aria-label={`Tanya via WhatsApp: ${service.title}`}
                title={`Tanya ${service.title} via WhatsApp`}
                className={cn(
                    'grid size-11 place-items-center rounded-xl transition-colors duration-300',
                    tone === 'dark' ? 'bg-night-900 text-stone-50 hover:bg-pine-600' : 'bg-sun-400 text-night-950 hover:bg-sun-300',
                )}
            >
                <WhatsappIcon className="size-5" />
            </a>
        </div>
    );
}

function Specs({ features, tone = 'dark' }: { features: string[]; tone?: 'dark' | 'light' }) {
    if (!features.length) return null;
    return (
        <ul className="mt-5 flex flex-wrap gap-1.5 text-[0.8rem] font-medium">
            {features.map((f) => (
                <li key={f} className={cn('rounded-lg px-2.5 py-1', tone === 'dark' ? 'bg-stone-50 text-stone-700 ring-1 ring-stone-200' : 'bg-stone-50/10 text-stone-100 ring-1 ring-stone-50/15')}>
                    {f}
                </li>
            ))}
        </ul>
    );
}

function FeaturedCard({ service, site }: { service: Service; site: Site }) {
    return (
        <article className="group grid w-full overflow-hidden rounded-[1.75rem] bg-night-900 text-stone-50 lg:grid-cols-2">
            <div className="relative aspect-[16/11] overflow-hidden bg-pine-800 lg:aspect-auto lg:min-h-[30rem]">
                {service.image && <Img image={service.image} sizes="(min-width: 1024px) 46vw, 100vw" className="transition-transform duration-[1.4s] ease-soft group-hover:scale-[1.04]" />}
                <span className="absolute top-5 left-5 rounded-lg bg-sun-400 px-3 py-1.5 text-xs font-bold tracking-wide text-night-950 uppercase">Paling diminati</span>
            </div>
            <div className="siteplan-light flex flex-col p-7 sm:p-10">
                <span className="grid size-12 place-items-center rounded-xl bg-pine-600">
                    <ServiceIcon name={service.icon} className="size-5 text-stone-50" />
                </span>
                <h3 className="mt-6 font-display text-display-sm text-stone-50">{service.title}</h3>
                {service.summary && <p className="mt-3 max-w-lg text-stone-300">{service.summary}</p>}
                <Specs features={service.features} tone="light" />
                <div className="mt-auto flex flex-wrap items-end justify-between gap-6 border-t border-stone-50/10 pt-6 max-lg:mt-8">
                    <Price service={service} tone="light" />
                    <Actions service={service} site={site} tone="light" />
                </div>
            </div>
        </article>
    );
}

function Card({ service, site }: { service: Service; site: Site }) {
    return (
        <article className="group flex w-full flex-col overflow-hidden rounded-[1.5rem] bg-stone-100 ring-1 ring-stone-200 transition-shadow duration-500 hover:shadow-[0_30px_60px_-35px_rgb(25_24_21/0.4)]">
            {service.image ? (
                <div className="gable-soft aspect-[16/11] overflow-hidden bg-pine-100">
                    <Img image={service.image} sizes="(min-width: 1024px) 30vw, (min-width: 768px) 50vw, 100vw" className="transition-transform duration-[1.4s] ease-soft group-hover:scale-[1.05]" />
                </div>
            ) : (
                <div className="flex items-center gap-3 px-6 pt-6">
                    <span className="grid size-11 place-items-center rounded-xl bg-pine-600 text-stone-50">
                        <ServiceIcon name={service.icon} className="size-5" />
                    </span>
                </div>
            )}
            <div className="flex flex-1 flex-col p-6">
                <h3 className="text-xl font-bold tracking-[-0.025em] text-stone-900">{service.title}</h3>
                {service.summary && <p className="mt-2 text-[0.95rem] leading-relaxed text-stone-600">{service.summary}</p>}
                <Specs features={service.features} />
                <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-7">
                    <Price service={service} />
                    <Actions service={service} site={site} />
                </div>
            </div>
        </article>
    );
}

/** Jumlah kolom desktop menyesuaikan jumlah unit (selain unggulan) agar baris terakhir tidak bolong. */
const GRID: Record<number, string> = {
    0: 'lg:grid-cols-1',
    1: 'lg:grid-cols-1',
    2: 'lg:grid-cols-2',
    3: 'lg:grid-cols-3',
    4: 'lg:grid-cols-2 xl:grid-cols-4',
    5: 'lg:grid-cols-3',
};

export function Services({ services, site }: { services: Service[]; site: Site }) {
    if (!services.length) return null;

    const featured = services.find((s) => s.featured) ?? null;
    const rest = services.filter((s) => s !== featured);

    return (
        <section id="tipe-unit" aria-labelledby="tipe-unit-title" className="section-y relative bg-stone-50">
            <div className="container-x">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
                    <div className="lg:col-span-7">
                        <SectionLabel index="02">Tipe unit</SectionLabel>
                        <WordReveal id="tipe-unit-title" text="Pilih rumah yang pas untuk keluarga Anda hari ini dan nanti." highlight="pas" className="mt-6 font-display text-display-md text-stone-900" />
                    </div>
                    <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.15}>
                        <p className="text-stone-600">Harga di bawah adalah harga mulai per tipe. Luas, spesifikasi teknis, dan unit yang masih tersedia ada di brosur. Minta lewat WhatsApp, kami kirim hari ini.</p>
                        <a href="#simulasi" className="group mt-5 inline-flex items-center gap-2 font-semibold text-pine-700 hover:text-pine-600">
                            <Calculator className="size-4" aria-hidden /> Hitung cicilan KPR
                            <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:rotate-45" aria-hidden />
                        </a>
                    </Reveal>
                </div>

                <div className={cn('mt-14 grid gap-5 md:grid-cols-2 lg:mt-20', GRID[Math.min(rest.length, 5)])}>
                    {featured && (
                        <Reveal className="col-span-full flex min-w-0">
                            <FeaturedCard service={featured} site={site} />
                        </Reveal>
                    )}
                    {rest.map((service, i) => (
                        <Reveal key={service.id} delay={(i % 3) * 0.08} className={cn('flex min-w-0', rest.length % 2 === 1 && i === rest.length - 1 && 'md:col-span-2 lg:col-span-1')}>
                            <Card service={service} site={site} />
                        </Reveal>
                    ))}
                </div>
            </div>
        </section>
    );
}
