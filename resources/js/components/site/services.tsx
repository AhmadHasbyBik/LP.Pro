import { AnimatePresence, m } from 'framer-motion';
import { ArrowUpRight, CalendarCheck, Clock4, Plus } from 'lucide-react';
import { useState } from 'react';
import { trackWhatsapp } from '@/lib/analytics';
import { bagian, tr } from '@/lib/i18n';
import { pilihPerawatan } from '@/lib/reservasi';
import { cn, EASE, formatUang, whatsappUrl } from '@/lib/utils';
import type { Service, Site } from '@/types';
import { Aurora, Img, Reveal, SectionLabel, ServiceIcon, trackSpotlight, WhatsappIcon, WordReveal } from './primitives';

function Price({ service, className }: { service: Service; className?: string }) {
    return (
        <p className={cn('font-display text-xl leading-none whitespace-nowrap text-stone-900 sm:text-2xl', className)}>
            {service.priceFrom ? formatUang(service.priceFrom) : tr('Konsultasi')}
            {service.priceFrom && service.priceUnit && <span className="ml-1 font-sans text-xs text-stone-500 sm:text-sm">{service.priceUnit}</span>}
        </p>
    );
}

function Actions({ service, site }: { service: Service; site: Site }) {
    const message = tr('Halo {0}, saya ingin bertanya tentang perawatan *{1}*. Apakah cocok untuk kondisi kulit saya?', site.name, service.title);
    const wa = whatsappUrl(site.whatsappNumber, message);
    return (
        <div className="flex flex-wrap items-center gap-3">
            <button
                type="button"
                onClick={() => pilihPerawatan(service.slug)}
                className="btn-sheen group/btn inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-rose-500 to-rose-600 py-2.5 pr-2.5 pl-5 text-sm font-semibold text-stone-50 shadow-[0_14px_30px_-14px_rgb(179_74_97/0.9)] transition-shadow hover:shadow-[0_18px_36px_-12px_rgb(179_74_97/1)]"
            >
                <CalendarCheck className="size-4" aria-hidden />
                {tr('Reservasi perawatan ini')}
                <span className="grid size-6 place-items-center rounded-full bg-stone-50/20 transition-transform duration-300 group-hover/btn:rotate-45">
                    <ArrowUpRight className="size-3.5" aria-hidden />
                </span>
            </button>
            {wa && (
                <a
                    href={wa}
                    target="_blank"
                    rel="noopener"
                    onClick={() => trackWhatsapp('service_card', { service: service.title })}
                    className="inline-flex items-center gap-2 rounded-full bg-white/60 px-4 py-2.5 text-sm font-medium text-stone-700 ring-1 ring-stone-300 backdrop-blur-sm transition-colors hover:text-rose-600 hover:ring-rose-300"
                >
                    <WhatsappIcon className="size-4" />
                    {tr('Tanya dulu')}
                </a>
            )}
        </div>
    );
}

/**
 * Menu perawatan ala spa: daftar bisa dibuka satu per satu, foto kapsul
 * di kiri mengikuti perawatan yang sedang dibuka.
 */
export function Services({ services, site }: { services: Service[]; site: Site }) {
    const initial = services.find((s) => s.featured) ?? services[0];
    const [openId, setOpenId] = useState<number | null>(initial?.id ?? null);
    if (!services.length) return null;

    const active = services.find((s) => s.id === openId) ?? initial!;

    return (
        <section id={bagian('perawatan')} aria-labelledby="perawatan-title" className="section-y relative overflow-hidden bg-stone-50">
            <Aurora className="opacity-60" />
            <div className="container-x relative z-[2]">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
                    <div className="lg:col-span-7">
                        <SectionLabel index="03">{tr('Perawatan')}</SectionLabel>
                        <WordReveal
                            id="perawatan-title"
                            text={tr('Perawatan yang disesuaikan dengan kulit Anda, bukan dengan tren.')}
                            highlight={tr('kulit Anda,')}
                            className="mt-6 font-display text-display-md text-stone-900"
                        />
                    </div>
                    <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.15}>
                        <p className="text-stone-600">
                            {tr('Setiap kunjungan pertama diawali analisis kulit bersama dokter. Harga yang tertera adalah harga mulai per sesi. Dokter akan menjelaskan rinciannya sebelum tindakan.')}
                        </p>
                    </Reveal>
                </div>

                <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-14">
                    {/* Foto organik yang mengikuti pilihan (desktop) */}
                    <div className="hidden lg:col-span-5 lg:block">
                        <div className="sticky top-28">
                            <div className="relative mx-auto max-w-md">
                                <div aria-hidden className="blob absolute -inset-5 bg-gradient-to-br from-rose-200/70 via-gold-100/60 to-transparent" style={{ animationDuration: '16s', animationDelay: '-5s' }} />
                                <div className="blob relative aspect-[4/5] overflow-hidden bg-rose-100 shadow-[0_50px_90px_-50px_rgb(70_27_39/0.6)]">
                                    <AnimatePresence initial={false}>
                                        <m.div
                                            key={active.id}
                                            className="absolute inset-0"
                                            initial={{ opacity: 0, scale: 1.12, filter: 'blur(10px)' }}
                                            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                                            exit={{ opacity: 0, filter: 'blur(6px)' }}
                                            transition={{ duration: 0.9, ease: EASE }}
                                        >
                                            <Img image={active.image} sizes="30vw" />
                                        </m.div>
                                    </AnimatePresence>
                                    <div aria-hidden className="absolute inset-0 bg-[radial-gradient(120%_80%_at_20%_0%,rgb(255_255_255/0.3),transparent_55%)]" />
                                </div>
                                {/* Kartu kaca: ringkasan perawatan aktif */}
                                <div className="glass absolute -bottom-6 -left-6 min-w-[15rem] rounded-[1.75rem] p-5">
                                    <AnimatePresence mode="wait" initial={false}>
                                        <m.div key={active.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease: EASE }}>
                                            <p className="flex items-center gap-2 text-[0.68rem] font-semibold tracking-[0.16em] text-rose-700 uppercase">
                                                <ServiceIcon name={active.icon} className="size-3.5" />
                                                {String(services.indexOf(active) + 1).padStart(2, '0')} / {String(services.length).padStart(2, '0')}
                                            </p>
                                            <p className="mt-2 font-display text-xl leading-tight text-stone-900">{active.title}</p>
                                            <Price service={active} className="mt-2 text-lg sm:text-xl" />
                                        </m.div>
                                    </AnimatePresence>
                                </div>
                                {active.priceNote && (
                                    <span className="glass float-soft absolute top-10 -right-4 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-stone-800">
                                        <Clock4 className="size-3.5 text-rose-500" aria-hidden />
                                        {active.priceNote}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <ul className="lg:col-span-7">
                        {services.map((service, i) => {
                            const open = service.id === openId;
                            const panelId = `perawatan-panel-${service.id}`;
                            return (
                                <Reveal as="li" key={service.id} delay={(i % 4) * 0.06} className="relative">
                                    {/* Sorotan kaca yang meluncur ke perawatan yang dibuka */}
                                    {open && <m.div layoutId="perawatan-aktif" aria-hidden className="glass absolute inset-0 -mx-3 rounded-[2rem] sm:-mx-5" transition={{ type: 'spring', stiffness: 260, damping: 32 }} />}
                                    {!open && <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-stone-300 to-transparent" />}
                                    <h3 className="relative">
                                        <button
                                            type="button"
                                            aria-expanded={open}
                                            aria-controls={panelId}
                                            onClick={() => setOpenId(open ? null : service.id)}
                                            onPointerMove={trackSpotlight}
                                            className="spotlight group -mx-3 flex w-[calc(100%+1.5rem)] items-center gap-4 rounded-[2rem] px-3 py-6 text-left sm:-mx-5 sm:w-[calc(100%+2.5rem)] sm:gap-6 sm:px-5"
                                        >
                                            <span className={cn('grid size-11 shrink-0 place-items-center rounded-full transition-colors duration-300', open ? 'bg-gradient-to-br from-rose-400 to-rose-600 text-stone-50 shadow-[0_10px_24px_-10px_rgb(179_74_97/0.9)]' : 'bg-rose-50 text-rose-500 group-hover:bg-rose-100')}>
                                                <ServiceIcon name={service.icon} className="size-5" />
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                                    <span className="font-display text-[1.35rem] leading-tight text-stone-900 sm:text-[1.6rem]">{service.title}</span>
                                                    {service.featured && (
                                                        <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-[0.68rem] font-semibold tracking-wide text-gold-700 uppercase">{tr('Paling diminati')}</span>
                                                    )}
                                                </span>
                                                {service.priceNote && (
                                                    <span className="mt-1 flex items-center gap-1.5 text-sm text-stone-500">
                                                        <Clock4 className="size-3.5" aria-hidden />
                                                        {service.priceNote}
                                                    </span>
                                                )}
                                            </span>
                                            <Price service={service} className="hidden sm:block" />
                                            <span className={cn('grid size-9 shrink-0 place-items-center rounded-full ring-1 transition-all duration-300', open ? 'rotate-45 bg-plum-900 text-stone-50 ring-plum-900' : 'text-stone-500 ring-stone-300')}>
                                                <Plus className="size-4" aria-hidden />
                                            </span>
                                        </button>
                                    </h3>
                                    <AnimatePresence initial={false}>
                                        {open && (
                                            <m.div
                                                id={panelId}
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.45, ease: EASE }}
                                                className="relative overflow-hidden"
                                            >
                                                <div className="pb-8 sm:pl-[4.25rem]">
                                                    {service.image && (
                                                        <div className="mb-5 aspect-[16/9] overflow-hidden rounded-3xl bg-rose-100 lg:hidden">
                                                            <Img image={service.image} sizes="90vw" />
                                                        </div>
                                                    )}
                                                    <Price service={service} className="mb-4 sm:hidden" />
                                                    {service.summary && <p className="max-w-xl text-pretty text-stone-600">{service.summary}</p>}
                                                    {service.features.length > 0 && (
                                                        <ul className="mt-4 flex flex-wrap gap-2 text-sm text-stone-700">
                                                            {service.features.map((f) => (
                                                                <li key={f} className="rounded-full bg-white/70 px-3 py-1 ring-1 ring-rose-200/70">
                                                                    {f}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    )}
                                                    <div className="mt-6">
                                                        <Actions service={service} site={site} />
                                                    </div>
                                                </div>
                                            </m.div>
                                        )}
                                    </AnimatePresence>
                                </Reveal>
                            );
                        })}
                    </ul>
                </div>
            </div>
        </section>
    );
}
