import { ArrowUpRight, Check } from 'lucide-react';
import { trackWhatsapp } from '@/lib/analytics';
import { cn, formatRupiah, whatsappUrl } from '@/lib/utils';
import type { Service, Site } from '@/types';
import { Img, Reveal, SectionLabel, ServiceIcon, WhatsappIcon, WordReveal } from './primitives';

function Price({ service, tone = 'dark' }: { service: Service; tone?: 'dark' | 'light' }) {
    return (
        <div>
            <p className={cn('text-xs tracking-[0.14em] uppercase', tone === 'dark' ? 'text-stone-500' : 'text-stone-300')}>
                {service.priceFrom ? 'Mulai dari' : 'Harga'}
            </p>
            <p className={cn('mt-1.5 font-display text-[1.6rem] leading-none tracking-tight whitespace-nowrap', tone === 'dark' ? 'text-stone-900' : 'text-stone-50')}>
                {service.priceFrom ? formatRupiah(service.priceFrom) : 'Sesuai kebutuhan'}
                {service.priceFrom && service.priceUnit && (
                    <span className={cn('ml-1 font-sans text-sm tracking-normal', tone === 'dark' ? 'text-stone-500' : 'text-stone-300')}>{service.priceUnit}</span>
                )}
            </p>
            {service.priceNote && <p className={cn('mt-1.5 text-xs', tone === 'dark' ? 'text-stone-500' : 'text-stone-400')}>{service.priceNote}</p>}
        </div>
    );
}

function AskButton({ service, site, tone = 'dark', compact = false }: { service: Service; site: Site; tone?: 'dark' | 'light' | 'clay'; compact?: boolean }) {
    const message = `Halo ${site.name}, saya tertarik dengan layanan *${service.title}*. Boleh minta info lebih lanjut?`;
    const url = whatsappUrl(site.whatsappNumber, message) ?? '#kontak';
    return (
        <a
            href={url}
            target="_blank"
            rel="noopener"
            onClick={() => trackWhatsapp('service_card', { service: service.title })}
            aria-label={`Tanya via WhatsApp: layanan ${service.title}`}
            title={`Tanya ${service.title} via WhatsApp`}
            className={cn(
                'group/btn inline-flex shrink-0 items-center gap-2 rounded-full text-sm font-medium transition-colors duration-300',
                compact ? 'size-12 justify-center' : 'py-2.5 pr-2.5 pl-4',
                tone === 'dark' && 'bg-ink-900 text-stone-50 hover:bg-clay-500',
                tone === 'light' && 'bg-stone-50 text-ink-900 hover:bg-brass-300',
                tone === 'clay' && 'bg-stone-50 text-clay-700 hover:bg-stone-100',
            )}
        >
            <WhatsappIcon className={compact ? 'size-5' : 'size-4'} />
            {!compact && (
                <>
                    <span className="hidden sm:inline">Tanya via WhatsApp</span>
                    <span className="sm:hidden">Tanya</span>
                    <span className="grid size-6 place-items-center rounded-full bg-current/10 transition-transform duration-300 group-hover/btn:rotate-45">
                        <ArrowUpRight className="size-3.5" aria-hidden />
                    </span>
                </>
            )}
        </a>
    );
}

function FeaturedCard({ service, site }: { service: Service; site: Site }) {
    return (
        <article className="group relative flex min-h-[34rem] w-full flex-col justify-end overflow-hidden rounded-[1.75rem] bg-ink-900 text-stone-50 lg:min-h-full">
            {service.image && (
                <div className="absolute inset-0">
                    <Img image={service.image} sizes="(min-width: 1024px) 50vw, 100vw" className="transition-transform duration-[1.4s] ease-soft group-hover:scale-[1.04]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/85 to-ink-950/35 lg:top-[28%] lg:to-ink-950/0" />
                </div>
            )}
            <div className="relative p-7 sm:p-10">
                <div className="flex items-center gap-3">
                    <span className="grid size-12 place-items-center rounded-full border border-stone-50/25 bg-stone-50/5 backdrop-blur-sm">
                        <ServiceIcon name={service.icon} className="size-5 text-brass-300" />
                    </span>
                    <span className="rounded-full bg-brass-400 px-3 py-1 text-xs font-semibold tracking-wide text-ink-950 uppercase">Paling diminati</span>
                </div>
                <h3 className="mt-6 font-display text-display-sm text-stone-50">{service.title}</h3>
                {service.summary && <p className="mt-3 max-w-lg text-stone-200">{service.summary}</p>}
                {service.features.length > 0 && (
                    <ul className="mt-6 grid max-w-lg gap-x-6 gap-y-2 text-sm text-stone-200 sm:grid-cols-2">
                        {service.features.map((f) => (
                            <li key={f} className="flex items-center gap-2">
                                <Check className="size-4 shrink-0 text-brass-300" aria-hidden />
                                {f}
                            </li>
                        ))}
                    </ul>
                )}
                <div className="mt-8 flex flex-wrap items-end justify-between gap-6 border-t border-stone-50/15 pt-6">
                    <Price service={service} tone="light" />
                    <AskButton service={service} site={site} tone="light" />
                </div>
            </div>
        </article>
    );
}

function Card({ service, site, index, variant, wide = false }: { service: Service; site: Site; index: number; variant: 'image' | 'plain' | 'clay'; wide?: boolean }) {
    const isClay = variant === 'clay';
    return (
        <article
            className={cn(
                'group relative flex w-full flex-col overflow-hidden rounded-[1.75rem] transition-shadow duration-500',
                wide && 'lg:flex-row lg:items-center',
                isClay ? 'bg-clay-500 text-stone-50' : 'bg-stone-100 ring-1 ring-stone-200 hover:shadow-[0_30px_60px_-35px_rgb(28_26_23/0.35)]',
            )}
        >
            {variant === 'image' && service.image && (
                <div className="aspect-[16/10] overflow-hidden bg-stone-200">
                    <Img image={service.image} sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw" className="transition-transform duration-[1.4s] ease-soft group-hover:scale-[1.05]" />
                </div>
            )}
            <div className={cn('flex flex-1 flex-col p-7', wide && 'lg:grid lg:grid-cols-[1fr_auto] lg:items-center lg:gap-10 lg:px-10 lg:py-9')}>
                <div className={cn('flex items-start justify-between gap-4', wide && 'lg:hidden')}>
                    <span className={cn('grid size-11 place-items-center rounded-full', isClay ? 'bg-stone-50/15' : 'bg-stone-50 ring-1 ring-stone-200')}>
                        <ServiceIcon name={service.icon} className={cn('size-5', isClay ? 'text-stone-50' : 'text-clay-500')} />
                    </span>
                    <span className={cn('font-display text-sm italic', isClay ? 'text-clay-100' : 'text-stone-400')}>{String(index + 1).padStart(2, '0')}</span>
                </div>
                <div className={cn(wide && 'lg:max-w-2xl')}>
                <h3 className={cn('mt-5 text-xl font-semibold tracking-tight', wide && 'lg:mt-0 lg:font-display lg:text-display-sm lg:font-normal', isClay ? 'text-stone-50' : 'text-stone-900')}>{service.title}</h3>
                {service.summary && <p className={cn('mt-2.5 text-[0.95rem] leading-relaxed', isClay ? 'text-clay-50' : 'text-stone-600')}>{service.summary}</p>}
                {variant !== 'image' && service.features.length > 0 && (
                    <ul className={cn('mt-4 flex flex-wrap gap-1.5 text-xs', isClay ? 'text-stone-50' : 'text-stone-600')}>
                        {service.features.map((f) => (
                            <li key={f} className={cn('rounded-full px-2.5 py-1', isClay ? 'bg-stone-50/15' : 'bg-stone-50 ring-1 ring-stone-200')}>
                                {f}
                            </li>
                        ))}
                    </ul>
                )}
                </div>
                <div className={cn('mt-auto flex flex-wrap items-end justify-between gap-4 pt-7', wide && 'lg:mt-0 lg:flex-nowrap lg:gap-10 lg:pt-0')}>
                    <Price service={service} tone={isClay ? 'light' : 'dark'} />
                    <AskButton service={service} site={site} tone={isClay ? 'clay' : 'dark'} compact={!wide} />
                </div>
            </div>
        </article>
    );
}

export function Services({ services, site }: { services: Service[]; site: Site }) {
    if (!services.length) return null;

    const featured = services.find((s) => s.featured) ?? null;
    const rest = services.filter((s) => s !== featured);

    return (
        <section id="layanan" aria-labelledby="layanan-title" className="section-y relative bg-stone-50">
            <div className="container-x">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
                    <div className="lg:col-span-7">
                        <SectionLabel index="02">Layanan</SectionLabel>
                        <WordReveal
                            id="layanan-title"
                            text="Satu studio untuk merancang, membangun, dan merawat ruang Anda."
                            highlight="merawat"
                            className="mt-6 font-display text-display-md text-stone-900"
                        />
                    </div>
                    <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.15}>
                        <p className="text-stone-600">
                            Harga di bawah adalah titik awal yang jujur. Angka pastinya kami tuliskan rinci di RAB setelah survei, tanpa biaya tersembunyi.
                        </p>
                    </Reveal>
                </div>

                <div className="mt-14 grid gap-5 md:grid-cols-2 lg:mt-20 lg:grid-cols-4 lg:grid-rows-[auto_auto]">
                    {featured && (
                        <Reveal className="flex min-w-0 md:col-span-2 lg:row-span-2">
                            <FeaturedCard service={featured} site={site} />
                        </Reveal>
                    )}
                    {rest.map((service, i) => {
                        // Variasi layout: kartu berfoto, kartu teks, dan kartu terakota lebar di akhir.
                        const isLast = i === rest.length - 1;
                        const overflow = rest.length - (featured ? 4 : 0);
                        const wide = isLast && (featured ? overflow === 1 : rest.length % 4 === 1);
                        const variant = isLast && !service.image ? 'clay' : service.image && i < 2 ? 'image' : 'plain';
                        return (
                            <Reveal key={service.id} delay={(i % 3) * 0.08} className={cn('flex min-w-0', wide && 'md:col-span-2 lg:col-span-4', !wide && isLast && rest.length % 2 === 1 && 'md:col-span-2 lg:col-span-1')}>
                                <Card service={service} site={site} index={i + (featured ? 1 : 0)} variant={variant} wide={wide} />
                            </Reveal>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
