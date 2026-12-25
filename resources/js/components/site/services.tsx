import { AnimatePresence, m } from 'framer-motion';
import { ArrowUpRight, Bath, BedDouble, Calculator, Maximize2, Ruler } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { trackWhatsapp } from '@/lib/analytics';
import { cicilanKpr, isUnitPrice, KPR_DEFAULT, PILIH_UNIT_EVENT, roundCicilan } from '@/lib/kpr';
import { parseSpek } from '@/lib/spesifikasi';
import type { Spek } from '@/lib/spesifikasi';
import { bagian, INGGRIS, LOKAL, tr } from '@/lib/i18n';
import { isiFormulir } from '@/lib/isi-formulir';
import { cn, EASE, formatHarga, whatsappUrl } from '@/lib/utils';
import type { Service, Site } from '@/types';
import { Img, Reveal, SectionLabel, ServiceIcon, IkonTanya, WordReveal } from './primitives';

function pilihUnit(service: Service) {
    window.dispatchEvent(new CustomEvent(PILIH_UNIT_EVENT, { detail: service.id }));
    document.getElementById(bagian('simulasi'))?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

/** Perkiraan cicilan dengan asumsi bawaan simulasi (DP, tenor, bunga). */
function cicilanMulai(service: Service): number | null {
    if (!isUnitPrice(service) || !service.priceFrom) return null;
    return roundCicilan(cicilanKpr(service.priceFrom * (1 - KPR_DEFAULT.dp / 100), KPR_DEFAULT.bunga, KPR_DEFAULT.tenor));
}

function hargaLabel(service: Service): string {
    if (!service.priceFrom) return tr('Hubungi kami');
    const unit = service.priceUnit && service.priceUnit.trim() !== '/unit' ? service.priceUnit : '';
    return `${formatHarga(service.priceFrom)}${unit}`;
}

/** Tombol Simulasi KPR + WhatsApp per tipe unit (dipakai juga di peta kawasan). */
export function UnitActions({ service, site, tone = 'dark' }: { service: Service; site: Site; tone?: 'dark' | 'light' }) {
    const message = tr('Halo {0}, saya tertarik dengan *{1}*. Boleh minta brosur & info unit yang tersedia?', site.name, service.title);
    const wa = whatsappUrl(site.whatsappNumber, message);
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
                    {tr('Simulasi')}<span className="sr-only">{' '}{tr('KPR')}{' '}{service.title}</span>
                </button>
            )}
            <a
                href={wa ?? `#${bagian('kontak')}`}
                target={wa ? '_blank' : undefined}
                rel="noopener"
                onClick={() => (wa ? trackWhatsapp('service_card', { service: service.title }) : isiFormulir({ service: service.title, message }))}
                aria-label={tr('Tanya via WhatsApp: {0}', service.title)}
                title={tr('Tanya {0} via WhatsApp', service.title)}
                className={cn(
                    'grid size-11 place-items-center rounded-xl transition-colors duration-300',
                    tone === 'dark' ? 'bg-night-900 text-stone-50 hover:bg-pine-600' : 'bg-sun-400 text-night-950 hover:bg-sun-300',
                )}
            >
                <IkonTanya wa={!!wa} className="size-5" />
            </a>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Ubin spesifikasi                                                     */
/* ------------------------------------------------------------------ */
/** Tanda perkiraan; pada edisi Inggris labelnya sudah menyebut "Est.". */
const KIRA = INGGRIS ? '' : '±';
const SATUAN_LUAS = INGGRIS ? 'sq ft' : 'm²';

function specTiles(spek: Spek) {
    return [
        spek.lt !== null && { icon: Maximize2, label: tr('Luas tanah'), value: spek.lt.toLocaleString(LOKAL), unit: SATUAN_LUAS },
        spek.lb !== null && { icon: Ruler, label: tr('Luas bangunan'), value: spek.lb.toLocaleString(LOKAL), unit: SATUAN_LUAS },
        spek.kt !== null && { icon: BedDouble, label: tr('Kamar tidur'), value: `${spek.kt}`, unit: '' },
        spek.km !== null && { icon: Bath, label: tr('Kamar mandi'), value: `${spek.km}`, unit: '' },
    ].filter(Boolean) as { icon: typeof Ruler; label: string; value: string; unit: string }[];
}

function SpecStrip({ spek, className }: { spek: Spek; className?: string }) {
    const tiles = specTiles(spek);
    if (!tiles.length) return null;
    return (
        <dl className={cn('grid grid-cols-2 gap-px overflow-hidden rounded-2xl sm:grid-cols-4', className)}>
            {tiles.map(({ icon: Icon, label, value, unit }, i) => (
                <m.div
                    key={label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: EASE, delay: 0.15 + i * 0.06 }}
                    className="flex flex-col-reverse gap-1 bg-stone-50/90 px-4 py-3 backdrop-blur-md"
                >
                    <dt className="flex items-center gap-1.5 text-[0.72rem] font-medium text-stone-600">
                        <Icon className="size-3.5 text-pine-600" aria-hidden />
                        {label}
                    </dt>
                    <dd className="text-xl leading-none font-bold tracking-[-0.03em] text-stone-900 tabular-nums">
                        {value}
                        {unit && <span className="ml-0.5 text-sm font-semibold text-stone-500">{unit}</span>}
                    </dd>
                </m.div>
            ))}
        </dl>
    );
}

/* ------------------------------------------------------------------ */
/* Panel tipe unit                                                      */
/* ------------------------------------------------------------------ */
function Panel({ service, site }: { service: Service; site: Site }) {
    const spek = parseSpek(service);
    const cicilan = cicilanMulai(service);

    return (
        <article>
            <div className="relative overflow-hidden rounded-[1.75rem] bg-pine-100">
                <div className="gable-soft relative aspect-[4/3] overflow-hidden sm:aspect-[16/9]">
                    <AnimatePresence initial={false} mode="popLayout">
                        <m.div
                            key={service.id}
                            className="absolute inset-0"
                            initial={{ opacity: 0, scale: 1.08 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.9, ease: EASE }}
                        >
                            {service.image ? (
                                <Img image={service.image} sizes="(min-width: 1024px) 58vw, 100vw" />
                            ) : (
                                <div className="grid h-full place-items-center bg-pine-100">
                                    <ServiceIcon name={service.icon} className="size-16 text-pine-500" />
                                </div>
                            )}
                        </m.div>
                    </AnimatePresence>
                    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-night-950/55 to-transparent" />
                </div>

                {service.featured && <span className="absolute top-[14%] left-5 rounded-lg bg-sun-400 px-3 py-1.5 text-xs font-bold tracking-wide text-night-950 uppercase sm:left-6">{tr('Paling diminati')}</span>}

                {/* Kartu harga mengambang */}
                <m.div
                    key={`harga-${service.id}`}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
                    className="absolute top-[12%] right-4 rounded-2xl bg-night-900/95 px-4 py-3 text-stone-50 shadow-[0_24px_50px_-24px_rgb(10_21_16/0.8)] backdrop-blur sm:right-6 sm:px-5 sm:py-4"
                >
                    <p className="text-[0.66rem] font-semibold tracking-[0.16em] text-sun-300 uppercase">{service.priceFrom ? tr('Harga mulai') : tr('Harga')}</p>
                    <p className="mt-1 text-[1.45rem] leading-none font-bold tracking-[-0.04em] sm:text-[1.9rem]">{hargaLabel(service)}</p>
                    {cicilan && (
                        <p className="mt-1.5 text-xs text-stone-300">
                            {tr('Cicilan ±')}<strong className="font-semibold text-stone-50">{formatHarga(cicilan)}</strong>{tr('/bln')}
                        </p>
                    )}
                </m.div>

                <SpecStrip key={`spek-${service.id}`} spek={spek} className="absolute inset-x-4 bottom-4 hidden sm:inset-x-6 sm:bottom-6 sm:grid" />
            </div>

            <SpecStrip key={`spek-m-${service.id}`} spek={spek} className="mt-3 bg-stone-200 ring-1 ring-stone-200 sm:hidden" />

            <m.div
                key={`teks-${service.id}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE, delay: 0.12 }}
                className="mt-7 grid gap-6 md:grid-cols-[1.3fr_1fr] md:items-start"
            >
                <div>
                    <h3 className="font-display text-display-sm text-stone-900">{service.title}</h3>
                    {service.summary && <p className="mt-3 max-w-xl leading-relaxed text-stone-600">{service.summary}</p>}
                    {service.priceNote && <p className="mt-2 text-xs text-stone-500">* {service.priceNote}</p>}
                </div>
                <div className="flex flex-col gap-5 md:items-end">
                    {spek.lainnya.length > 0 && (
                        <ul className="flex flex-wrap gap-1.5 text-[0.8rem] font-medium md:justify-end">
                            {spek.lainnya.map((f) => (
                                <li key={f} className="rounded-lg bg-stone-100 px-2.5 py-1 text-stone-700 ring-1 ring-stone-200">
                                    {f}
                                </li>
                            ))}
                        </ul>
                    )}
                    <UnitActions service={service} site={site} />
                </div>
            </m.div>
        </article>
    );
}

/* ------------------------------------------------------------------ */
/* Tabel perbandingan                                                   */
/* ------------------------------------------------------------------ */
function Compare({ services, activeId, onPick }: { services: Service[]; activeId: number; onPick: (s: Service) => void }) {
    const rows = services.map((s) => ({ service: s, spek: parseSpek(s), cicilan: cicilanMulai(s) }));
    const has = {
        lt: rows.some((r) => r.spek.lt !== null),
        lb: rows.some((r) => r.spek.lb !== null),
        kamar: rows.some((r) => r.spek.kt !== null || r.spek.km !== null),
        cicilan: rows.some((r) => r.cicilan !== null),
    };
    if (rows.length < 2 || !(has.lt || has.lb || has.kamar)) return null;
    const maxLt = Math.max(...rows.map((r) => r.spek.lt ?? 0)) || 1;
    const maxLb = Math.max(...rows.map((r) => r.spek.lb ?? 0)) || 1;

    const Bar = ({ value, max }: { value: number | null; max: number }) =>
        value === null ? (
            <span className="text-stone-400">–</span>
        ) : (
            <span className="flex items-center gap-3">
                <span className="min-w-14 font-semibold text-stone-900 tabular-nums">{value.toLocaleString(LOKAL)} {SATUAN_LUAS}</span>
                <span className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-stone-200 md:block" aria-hidden>
                    <m.span
                        className="block h-full rounded-full bg-pine-500"
                        initial={{ width: 0 }}
                        whileInView={{ width: `${(value / max) * 100}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, ease: EASE }}
                    />
                </span>
            </span>
        );

    return (
        <Reveal className="mt-16 lg:mt-20">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <h3 className="text-xl font-bold tracking-[-0.025em] text-stone-900">{tr('Bandingkan semua tipe')}</h3>
                {has.cicilan && (
                    <p className="text-xs text-stone-500">
                        {tr('Cicilan dengan asumsi DP')}{' '}{KPR_DEFAULT.dp}{tr('%, tenor')}{' '}{KPR_DEFAULT.tenor}{' '}{tr('tahun, bunga')}{' '}{KPR_DEFAULT.bunga.toLocaleString(LOKAL)}%.
                    </p>
                )}
            </div>
            <div className="relative scrollbar-none -mx-5 mt-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
                <table className="w-full min-w-[46rem] border-separate border-spacing-0 text-left text-sm whitespace-nowrap">
                    <thead>
                        <tr className="text-[0.72rem] font-semibold tracking-[0.12em] text-stone-500 uppercase">
                            <th scope="col" className="border-b border-stone-300 py-3 pr-4 font-semibold">
                                {tr('Tipe')}
                            </th>
                            {has.lt && (
                                <th scope="col" className="border-b border-stone-300 px-4 py-3 font-semibold">
                                    {tr('Luas tanah')}
                                </th>
                            )}
                            {has.lb && (
                                <th scope="col" className="border-b border-stone-300 px-4 py-3 font-semibold">
                                    {tr('Luas bangunan')}
                                </th>
                            )}
                            {has.kamar && (
                                <th scope="col" className="border-b border-stone-300 px-4 py-3 font-semibold">
                                    {tr('Kamar')}
                                </th>
                            )}
                            <th scope="col" className="border-b border-stone-300 px-4 py-3 font-semibold">
                                {tr('Harga mulai')}
                            </th>
                            {has.cicilan && (
                                <th scope="col" className="border-b border-stone-300 px-4 py-3 font-semibold">
                                    {tr('Cicilan/bln')}
                                </th>
                            )}
                            <th scope="col" className="border-b border-stone-300 py-3 pl-4">
                                <span className="sr-only">{tr('Aksi')}</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map(({ service, spek, cicilan }) => {
                            const active = service.id === activeId;
                            return (
                                <tr key={service.id} className={cn('transition-colors duration-300', active ? 'bg-pine-50' : 'hover:bg-stone-100')}>
                                    <th scope="row" className="border-b border-stone-200 py-4 pr-4 font-bold text-stone-900">
                                        <span className="flex items-center gap-2.5">
                                            <span className={cn('size-2 rounded-full transition-colors', active ? 'bg-sun-400' : 'bg-stone-300')} aria-hidden />
                                            {service.title}
                                        </span>
                                    </th>
                                    {has.lt && (
                                        <td className="border-b border-stone-200 px-4 py-4">
                                            <Bar value={spek.lt} max={maxLt} />
                                        </td>
                                    )}
                                    {has.lb && (
                                        <td className="border-b border-stone-200 px-4 py-4">
                                            <Bar value={spek.lb} max={maxLb} />
                                        </td>
                                    )}
                                    {has.kamar && (
                                        <td className="border-b border-stone-200 px-4 py-4 text-stone-700 tabular-nums">
                                            {[spek.kt !== null && tr('{0} KT', spek.kt), spek.km !== null && tr('{0} KM', spek.km)].filter(Boolean).join(' · ') || '–'}
                                        </td>
                                    )}
                                    <td className="border-b border-stone-200 px-4 py-4 font-bold whitespace-nowrap text-stone-900">{hargaLabel(service)}</td>
                                    {has.cicilan && <td className="border-b border-stone-200 px-4 py-4 whitespace-nowrap text-stone-700">{cicilan ? `${KIRA}${formatHarga(cicilan)}` : '–'}</td>}
                                    <td className="border-b border-stone-200 py-4 pl-4 text-right">
                                        <button
                                            type="button"
                                            onClick={() => onPick(service)}
                                            className="group inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-semibold whitespace-nowrap text-pine-700 transition-colors hover:bg-pine-100"
                                        >
                                            {tr('Lihat')}<span className="sr-only"> {service.title}</span>
                                            <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:rotate-45" aria-hidden />
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </Reveal>
    );
}

/** Kartu kecil di bawah daftar tipe: cicilan tipe aktif + pintasan ke simulasi. */
function ActiveKpr({ service }: { service: Service }) {
    const cicilan = cicilanMulai(service);
    if (!cicilan) return null;
    return (
        <div className="siteplan relative mt-6 hidden overflow-hidden rounded-2xl bg-sun-100 p-5 ring-1 ring-sun-200 lg:block">
            <p className="text-[0.7rem] font-semibold tracking-[0.16em] text-sun-700 uppercase">{tr('Cicilan mulai')}</p>
            <p className="mt-1.5 text-[1.9rem] leading-none font-bold tracking-[-0.04em] text-night-950">
                <AnimatePresence mode="wait" initial={false}>
                    <m.span key={cicilan} className="inline-block" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: EASE }}>
                        {KIRA}{formatHarga(cicilan)}
                    </m.span>
                </AnimatePresence>
                <span className="ml-1 text-sm font-medium tracking-normal text-stone-600">{tr('/bulan')}</span>
            </p>
            <p className="mt-1 text-sm text-stone-600">{service.title}</p>
            <button
                type="button"
                onClick={() => pilihUnit(service)}
                className="group mt-4 inline-flex items-center gap-2 rounded-xl bg-night-900 py-2.5 pr-2.5 pl-4 text-sm font-semibold text-stone-50 transition-colors hover:bg-pine-700"
            >
                {tr('Atur DP & tenor')}
                <span className="grid size-7 place-items-center rounded-lg bg-sun-400 text-night-950 transition-transform duration-500 ease-soft group-hover:rotate-45">
                    <ArrowUpRight className="size-3.5" aria-hidden />
                </span>
            </button>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Section                                                              */
/* ------------------------------------------------------------------ */
export function Services({ services, site }: { services: Service[]; site: Site }) {
    const [activeId, setActiveId] = useState<number | null>(() => (services.find((s) => s.featured) ?? services[0])?.id ?? null);
    const tabRefs = useRef<Record<number, HTMLButtonElement | null>>({});
    const panelRef = useRef<HTMLDivElement>(null);
    const baseId = useId();

    if (!services.length) return null;
    const active = services.find((s) => s.id === activeId) ?? services[0];
    const activeIndex = services.indexOf(active);

    const onKey = (e: ReactKeyboardEvent) => {
        const delta = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        let next: Service | undefined;
        if (delta) next = services[(activeIndex + delta + services.length) % services.length];
        if (e.key === 'Home') next = services[0];
        if (e.key === 'End') next = services[services.length - 1];
        if (!next) return;
        e.preventDefault();
        setActiveId(next.id);
        tabRefs.current[next.id]?.focus();
        tabRefs.current[next.id]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };

    return (
        <section id={bagian('tipe-unit')} aria-labelledby="tipe-unit-title" className="section-y relative bg-stone-50">
            <div className="container-x">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
                    <div className="lg:col-span-7">
                        <SectionLabel index="03">{tr('Tipe unit')}</SectionLabel>
                        <WordReveal id="tipe-unit-title" text={tr('Pilih rumah yang pas untuk keluarga Anda hari ini dan nanti.')} highlight={tr('pas')} className="mt-6 font-display text-display-md text-stone-900" />
                    </div>
                    <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.15}>
                        <p className="text-stone-600">{tr('Harga di bawah adalah harga mulai per tipe. Luas, spesifikasi teknis, dan unit yang masih tersedia ada di brosur. Minta lewat WhatsApp, kami kirim hari ini.')}</p>
                        <a href={`#${bagian('simulasi')}`} className="group mt-5 inline-flex items-center gap-2 font-semibold text-pine-700 hover:text-pine-600">
                            <Calculator className="size-4" aria-hidden />{' '}{tr('Hitung cicilan KPR')}
                            <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:rotate-45" aria-hidden />
                        </a>
                    </Reveal>
                </div>

                <div className="mt-12 grid gap-6 lg:mt-16 lg:grid-cols-12 lg:gap-10">
                    {/* Daftar tipe (tab) */}
                    <Reveal className="min-w-0 lg:col-span-4">
                        <div
                            role="tablist"
                            aria-label={tr('Tipe unit')}
                            aria-orientation="vertical"
                            className="scrollbar-none -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0 lg:flex-col lg:gap-1.5 lg:overflow-visible"
                        >
                            {services.map((service, i) => {
                                const selected = service.id === active.id;
                                const spek = parseSpek(service);
                                const meta = [spek.lt !== null && tr('LT {0}', spek.lt.toLocaleString(LOKAL)), spek.lb !== null && tr('LB {0} m²', spek.lb.toLocaleString(LOKAL))].filter(Boolean).join(' · ');
                                return (
                                    <button
                                        key={service.id}
                                        ref={(el) => {
                                            tabRefs.current[service.id] = el;
                                        }}
                                        id={`${baseId}-tab-${service.id}`}
                                        role="tab"
                                        type="button"
                                        aria-selected={selected}
                                        aria-controls={`${baseId}-panel`}
                                        tabIndex={selected ? 0 : -1}
                                        onClick={(e) => {
                                            setActiveId(service.id);
                                            e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                                        }}
                                        onKeyDown={onKey}
                                        className={cn(
                                            'group relative shrink-0 rounded-2xl text-left transition-colors duration-300 lg:w-full',
                                            selected ? 'text-stone-50' : 'text-stone-800 hover:bg-stone-100',
                                        )}
                                    >
                                        {selected && (
                                            <m.span
                                                layoutId="tipe-aktif"
                                                className="absolute inset-0 rounded-2xl bg-night-900 shadow-[0_24px_50px_-28px_rgb(10_21_16/0.9)]"
                                                transition={{ type: 'spring', stiffness: 380, damping: 36 }}
                                            />
                                        )}
                                        <span className="relative flex items-center gap-4 px-4 py-3 lg:px-5 lg:py-5">
                                            <span className={cn('hidden text-xs font-bold tabular-nums lg:block', selected ? 'text-sun-300' : 'text-stone-400')}>{String(i + 1).padStart(2, '0')}</span>
                                            <span className="min-w-0 flex-1">
                                                <span className="block font-bold tracking-[-0.02em] whitespace-nowrap lg:text-lg">{service.title}</span>
                                                {meta && <span className={cn('mt-0.5 hidden text-sm lg:block', selected ? 'text-stone-400' : 'text-stone-500')}>{meta}</span>}
                                                <span className={cn('mt-0.5 block text-sm font-semibold lg:hidden', selected ? 'text-sun-300' : 'text-stone-500')}>{hargaLabel(service)}</span>
                                            </span>
                                            <span className={cn('hidden text-right font-bold tracking-[-0.03em] whitespace-nowrap lg:block', selected ? 'text-sun-300' : 'text-stone-900')}>
                                                {hargaLabel(service)}
                                            </span>
                                        </span>
                                        {/* garis atap kecil sebagai penanda aktif */}
                                        <span
                                            aria-hidden
                                            className={cn(
                                                'absolute top-1/2 -left-3 hidden h-px w-0 bg-sun-400 transition-all duration-500 ease-soft lg:block',
                                                selected ? 'w-6' : 'group-hover:w-3 group-hover:bg-stone-300',
                                            )}
                                        />
                                    </button>
                                );
                            })}
                        </div>
                        <ActiveKpr service={active} />
                    </Reveal>

                    {/* Panel */}
                    <Reveal delay={0.1} className="min-w-0 lg:col-span-8">
                        <div ref={panelRef} id={`${baseId}-panel`} role="tabpanel" aria-labelledby={`${baseId}-tab-${active.id}`} tabIndex={0} className="rounded-[1.75rem] focus-visible:outline-offset-8">
                            <Panel service={active} site={site} />
                        </div>
                    </Reveal>
                </div>

                <Compare
                    services={services}
                    activeId={active.id}
                    onPick={(s) => {
                        setActiveId(s.id);
                        panelRef.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
                    }}
                />
            </div>
        </section>
    );
}
