import { AnimatePresence, m } from 'framer-motion';
import { ArrowUpRight, Check } from 'lucide-react';
import { useId, useState } from 'react';
import { trackWhatsapp } from '@/lib/analytics';
import { bagian, tr } from '@/lib/i18n';
import { isiFormulir } from '@/lib/isi-formulir';
import { cn, EASE, formatUang, whatsappUrl } from '@/lib/utils';
import type { Service, Site } from '@/types';
import {
    CropMarks,
    Img,
    Reveal,
    SectionLabel,
    ServiceIcon,
    IkonTanya,
    WordReveal,
} from './primitives';

function Price({
    service,
    tone = 'dark',
}: {
    service: Service;
    tone?: 'dark' | 'light';
}) {
    return (
        <div>
            <p
                className={cn(
                    'text-xs tracking-[0.14em] uppercase',
                    tone === 'dark' ? 'text-stone-500' : 'text-stone-300',
                )}
            >
                {service.priceFrom ? tr('Mulai dari') : tr('Harga')}
            </p>
            <p
                className={cn(
                    'mt-1.5 font-display text-[1.6rem] leading-none tracking-tight whitespace-nowrap',
                    tone === 'dark' ? 'text-stone-900' : 'text-stone-50',
                )}
            >
                {service.priceFrom
                    ? formatUang(service.priceFrom)
                    : tr('Sesuai kebutuhan')}
                {service.priceFrom && service.priceUnit && (
                    <span
                        className={cn(
                            'ml-1 font-sans text-sm tracking-normal',
                            tone === 'dark'
                                ? 'text-stone-500'
                                : 'text-stone-300',
                        )}
                    >
                        {service.priceUnit}
                    </span>
                )}
            </p>
            {service.priceNote && (
                <p
                    className={cn(
                        'mt-1.5 text-xs',
                        tone === 'dark' ? 'text-stone-500' : 'text-stone-400',
                    )}
                >
                    {service.priceNote}
                </p>
            )}
        </div>
    );
}

function AskButton({
    service,
    site,
    tone = 'dark',
    compact = false,
}: {
    service: Service;
    site: Site;
    tone?: 'dark' | 'light' | 'clay';
    compact?: boolean;
}) {
    const message = tr('Halo {0}, saya tertarik dengan layanan *{1}*. Boleh minta info lebih lanjut?', site.name, service.title);
    const wa = whatsappUrl(site.whatsappNumber, message);
    return (
        <a
            href={wa ?? `#${bagian('kontak')}`}
            target={wa ? '_blank' : undefined}
            rel="noopener"
            onClick={() => (wa ? trackWhatsapp('service_card', { service: service.title }) : isiFormulir({ service: service.title, message }))}
            aria-label={tr('Tanya via WhatsApp: layanan {0}', service.title)}
            title={tr('Tanya {0} via WhatsApp', service.title)}
            className={cn(
                'group/btn inline-flex shrink-0 items-center gap-2 rounded-full text-sm font-medium transition-colors duration-300',
                compact ? 'size-12 justify-center' : 'py-2.5 pr-2.5 pl-4',
                tone === 'dark' && 'bg-ink-900 text-stone-50 hover:bg-clay-500',
                tone === 'light' &&
                    'bg-stone-50 text-ink-900 hover:bg-brass-300',
                tone === 'clay' &&
                    'bg-stone-50 text-clay-700 hover:bg-stone-100',
            )}
        >
            <IkonTanya wa={!!wa} className={compact ? 'size-5' : 'size-4'} />
            {!compact && (
                <>
                    <span className="hidden sm:inline">{wa ? tr('Tanya via WhatsApp') : tr('Tanya layanan ini')}</span>
                    <span className="sm:hidden">{tr('Tanya')}</span>
                    <span className="grid size-6 place-items-center rounded-full bg-current/10 transition-transform duration-300 group-hover/btn:rotate-45">
                        <ArrowUpRight className="size-3.5" aria-hidden />
                    </span>
                </>
            )}
        </a>
    );
}

/** Visual layanan: foto, atau ikon di atas grid kalkir bila foto belum diunggah. */
function ServiceVisual({
    service,
    sizes,
}: {
    service: Service;
    sizes: string;
}) {
    if (service.image) return <Img image={service.image} sizes={sizes} />;
    return (
        <div className="grid size-full place-items-center bg-ink-900 blueprint blueprint-dark">
            <span className="grid size-28 place-items-center rounded-full border border-brass-400/40">
                <ServiceIcon
                    name={service.icon}
                    className="size-12 text-brass-300"
                />
            </span>
        </div>
    );
}

function Features({
    service,
    tone = 'dark',
}: {
    service: Service;
    tone?: 'dark' | 'light';
}) {
    if (!service.features.length) return null;
    return (
        <ul
            className={cn(
                'grid gap-x-6 gap-y-2.5 text-[0.95rem] sm:grid-cols-2',
                tone === 'dark' ? 'text-stone-700' : 'text-stone-200',
            )}
        >
            {service.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                    <Check
                        className="mt-0.5 size-4 shrink-0 text-clay-500"
                        aria-hidden
                    />
                    {f}
                </li>
            ))}
        </ul>
    );
}

/** Panel detail besar (desktop) yang menempel saat daftar digulir. */
function Preview({
    service,
    index,
    total,
    site,
    panelId,
    tabId,
    layer,
}: {
    service: Service;
    index: number;
    total: number;
    site: Site;
    panelId: string;
    tabId: string;
    layer: number;
}) {
    return (
        <div
            id={panelId}
            role="region"
            aria-labelledby={tabId}
            className="relative"
        >
            <div className="relative text-stone-400">
                <CropMarks className="-inset-3" />
                <div className="relative aspect-[4/3] overflow-hidden rounded-[2px] bg-ink-900">
                    <AnimatePresence initial={false}>
                        <m.div
                            key={service.id}
                            className="absolute inset-0"
                            style={{ zIndex: layer }}
                            initial={{ clipPath: 'inset(0% 0% 0% 100%)' }}
                            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                            exit={{ opacity: 1, transition: { duration: 0.9 } }}
                            transition={{
                                duration: 0.85,
                                ease: [0.77, 0, 0.18, 1],
                            }}
                        >
                            <m.div
                                className="size-full"
                                initial={{ scale: 1.12 }}
                                animate={{ scale: 1 }}
                                transition={{ duration: 1.4, ease: EASE }}
                            >
                                <ServiceVisual
                                    service={service}
                                    sizes="(min-width: 1024px) 46vw, 100vw"
                                />
                            </m.div>
                        </m.div>
                    </AnimatePresence>
                    <div
                        aria-hidden
                        className="pointer-events-none absolute inset-x-0 top-0 z-[60] flex items-start justify-between bg-gradient-to-b from-ink-950/55 to-transparent p-5 pb-14 text-stone-50"
                    >
                        <span className="font-display text-sm italic">
                            {String(index + 1).padStart(2, '0')}{' '}
                            <span className="text-stone-50/60">
                                / {String(total).padStart(2, '0')}
                            </span>
                        </span>
                        {service.featured && (
                            <span className="rounded-full bg-brass-400 px-3 py-1 text-[0.7rem] font-semibold tracking-wide text-ink-950 uppercase">
                                {tr('Paling diminati')}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
                <m.div
                    key={service.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    className="pt-9"
                >
                    <div className="flex items-start gap-4">
                        <span className="grid size-12 shrink-0 place-items-center rounded-full border border-stone-300">
                            <ServiceIcon
                                name={service.icon}
                                className="size-5 text-clay-500"
                            />
                        </span>
                        <div>
                            <h3 className="font-display text-display-sm text-stone-900">
                                {service.title}
                            </h3>
                            {service.summary && (
                                <p className="mt-2 max-w-xl leading-relaxed text-stone-600">
                                    {service.summary}
                                </p>
                            )}
                        </div>
                    </div>
                    <div className="mt-7 pl-16">
                        <Features service={service} />
                    </div>
                    <div className="mt-8 flex flex-wrap items-end justify-between gap-6 border-t border-stone-300 pt-6 pl-16">
                        <Price service={service} />
                        <AskButton service={service} site={site} />
                    </div>
                </m.div>
            </AnimatePresence>
        </div>
    );
}

export function Services({
    services,
    site,
}: {
    services: Service[];
    site: Site;
}) {
    const uid = useId();
    const initial = Math.max(
        0,
        services.findIndex((s) => s.featured),
    );
    const [active, setActive] = useState(initial);
    const [layer, setLayer] = useState(1);

    if (!services.length) return null;
    const current = services[Math.min(active, services.length - 1)];
    const tabId = (i: number) => `${uid}-tab-${i}`;
    const desktopPanel = `${uid}-panel`;
    const mobilePanel = (i: number) => `${uid}-panel-${i}`;

    const select = (i: number) => {
        if (i === active) return;
        setActive(i);
        setLayer((l) => l + 1);
    };

    return (
        <section
            id={bagian('layanan')}
            aria-labelledby="layanan-title"
            className="relative bg-stone-50 section-y"
        >
            <div className="container-x">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
                    <div className="lg:col-span-7">
                        <SectionLabel index="02">{tr('Layanan')}</SectionLabel>
                        <WordReveal
                            id="layanan-title"
                            text={tr('Satu studio untuk merancang, membangun, dan merawat ruang Anda.')}
                            highlight={tr('merawat')}
                            className="mt-6 font-display text-display-md text-stone-900"
                        />
                    </div>
                    <Reveal
                        className="lg:col-span-4 lg:col-start-9"
                        delay={0.15}
                    >
                        <p className="text-stone-600">
                            {tr('Harga di bawah adalah titik awal yang jujur. Angka pastinya kami tuliskan rinci di RAB setelah survei, tanpa biaya tersembunyi.')}
                        </p>
                    </Reveal>
                </div>

                <div className="mt-14 lg:mt-20 lg:grid lg:grid-cols-12 lg:gap-x-10 xl:gap-x-16">
                    <ul
                        aria-label={tr('Daftar layanan')}
                        className="border-t border-stone-300 lg:col-span-6"
                    >
                        {services.map((service, i) => {
                            const selected = i === active;
                            return (
                                <Reveal
                                    as="li"
                                    key={service.id}
                                    delay={i * 0.05}
                                    y={16}
                                    className="relative border-b border-stone-300"
                                >
                                    <button
                                        type="button"
                                        id={tabId(i)}
                                        aria-expanded={selected}
                                        aria-controls={`${desktopPanel} ${mobilePanel(i)}`}
                                        onClick={() => select(i)}
                                        onFocus={() => select(i)}
                                        onPointerEnter={(e) =>
                                            e.pointerType === 'mouse' &&
                                            select(i)
                                        }
                                        className="group grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 py-6 text-left sm:grid-cols-[3.5rem_1fr_auto] lg:py-7"
                                    >
                                        <span
                                            className={cn(
                                                'font-display text-sm italic transition-colors duration-500',
                                                selected
                                                    ? 'text-clay-500'
                                                    : 'text-stone-400',
                                            )}
                                        >
                                            {String(i + 1).padStart(2, '0')}
                                        </span>
                                        <span className="min-w-0">
                                            <span
                                                className={cn(
                                                    'block font-display text-[clamp(1.45rem,1.1rem+1.1vw,2.25rem)] leading-tight tracking-[-0.02em] transition-[color,translate] duration-500 ease-soft',
                                                    selected
                                                        ? 'translate-x-0 text-stone-900 lg:translate-x-3'
                                                        : 'text-stone-500 group-hover:text-stone-800',
                                                )}
                                            >
                                                {service.title}
                                                {service.featured && (
                                                    <span
                                                        aria-hidden
                                                        className="ml-2 inline-block size-2 -translate-y-1 rounded-full bg-brass-400 align-middle"
                                                    />
                                                )}
                                            </span>
                                            <span
                                                className={cn(
                                                    'mt-1 block text-sm transition-[color,translate] duration-500 ease-soft',
                                                    selected
                                                        ? 'text-stone-600 lg:translate-x-3'
                                                        : 'text-stone-500',
                                                )}
                                            >
                                                {service.priceFrom
                                                    ? tr('Mulai {0}{1}', formatUang(service.priceFrom), service.priceUnit ? ` ${service.priceUnit}` : '')
                                                    : tr('Harga sesuai kebutuhan')}
                                            </span>
                                        </span>
                                        <span
                                            aria-hidden
                                            className={cn(
                                                'grid size-11 place-items-center rounded-full border transition-all duration-500 ease-soft',
                                                selected
                                                    ? 'rotate-45 border-clay-500 bg-clay-500 text-stone-50'
                                                    : 'border-stone-300 text-stone-500 group-hover:border-stone-500',
                                            )}
                                        >
                                            <ArrowUpRight className="size-4" />
                                        </span>
                                    </button>
                                    {selected && (
                                        <m.span
                                            aria-hidden
                                            layoutId="layanan-garis"
                                            className="absolute -bottom-px left-0 z-[1] h-px w-full bg-clay-500"
                                            transition={{
                                                duration: 0.6,
                                                ease: EASE,
                                            }}
                                        />
                                    )}

                                    {/* Panel di HP: terbuka di bawah baris aktif */}
                                    <AnimatePresence initial={false}>
                                        {selected && (
                                            <m.div
                                                id={mobilePanel(i)}
                                                role="region"
                                                aria-labelledby={tabId(i)}
                                                className="overflow-hidden lg:hidden"
                                                initial={{
                                                    height: 0,
                                                    opacity: 0,
                                                }}
                                                animate={{
                                                    height: 'auto',
                                                    opacity: 1,
                                                }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{
                                                    height: {
                                                        duration: 0.5,
                                                        ease: EASE,
                                                    },
                                                    opacity: { duration: 0.3 },
                                                }}
                                            >
                                                <div className="pb-8">
                                                    <div className="relative aspect-[16/10] overflow-hidden rounded-[2px] bg-ink-900">
                                                        <ServiceVisual
                                                            service={service}
                                                            sizes="100vw"
                                                        />
                                                        {service.featured && (
                                                            <span className="absolute top-4 right-4 rounded-full bg-brass-400 px-3 py-1 text-[0.7rem] font-semibold tracking-wide text-ink-950 uppercase">
                                                                {tr('Paling diminati')}
                                                            </span>
                                                        )}
                                                    </div>
                                                    {service.summary && (
                                                        <p className="mt-5 leading-relaxed text-stone-600">
                                                            {service.summary}
                                                        </p>
                                                    )}
                                                    <div className="mt-5">
                                                        <Features
                                                            service={service}
                                                        />
                                                    </div>
                                                    <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-stone-200 pt-5">
                                                        <Price
                                                            service={service}
                                                        />
                                                        <AskButton
                                                            service={service}
                                                            site={site}
                                                        />
                                                    </div>
                                                </div>
                                            </m.div>
                                        )}
                                    </AnimatePresence>
                                </Reveal>
                            );
                        })}
                    </ul>

                    <div className="hidden lg:col-span-6 lg:block">
                        <div className="sticky top-28">
                            <Preview
                                service={current}
                                index={active}
                                total={services.length}
                                site={site}
                                panelId={desktopPanel}
                                tabId={tabId(active)}
                                layer={layer}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
