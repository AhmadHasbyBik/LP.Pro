import { AnimatePresence, m } from 'framer-motion';
import { ArrowUpRight, CalendarCheck, Clock4, Plus } from 'lucide-react';
import { useState } from 'react';
import { trackWhatsapp } from '@/lib/analytics';
import { pilihPerawatan } from '@/lib/reservasi';
import { cn, EASE, formatRupiah, whatsappUrl } from '@/lib/utils';
import type { Service, Site } from '@/types';
import { Img, Reveal, SectionLabel, ServiceIcon, WhatsappIcon, WordReveal } from './primitives';

function Price({ service, className }: { service: Service; className?: string }) {
    return (
        <p className={cn('font-display text-xl leading-none whitespace-nowrap text-stone-900 sm:text-2xl', className)}>
            {service.priceFrom ? formatRupiah(service.priceFrom) : 'Konsultasi'}
            {service.priceFrom && service.priceUnit && <span className="ml-1 font-sans text-xs text-stone-500 sm:text-sm">{service.priceUnit}</span>}
        </p>
    );
}

function Actions({ service, site }: { service: Service; site: Site }) {
    const message = `Halo ${site.name}, saya ingin bertanya tentang perawatan *${service.title}*. Apakah cocok untuk kondisi kulit saya?`;
    const wa = whatsappUrl(site.whatsappNumber, message);
    return (
        <div className="flex flex-wrap items-center gap-3">
            <button
                type="button"
                onClick={() => pilihPerawatan(service.slug)}
                className="group/btn inline-flex items-center gap-2 rounded-full bg-rose-500 py-2.5 pr-2.5 pl-5 text-sm font-semibold text-stone-50 transition-colors hover:bg-rose-600"
            >
                <CalendarCheck className="size-4" aria-hidden />
                Reservasi perawatan ini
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
                    className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-stone-700 ring-1 ring-stone-300 transition-colors hover:text-rose-600 hover:ring-rose-300"
                >
                    <WhatsappIcon className="size-4" />
                    Tanya dulu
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
        <section id="perawatan" aria-labelledby="perawatan-title" className="section-y relative bg-stone-50">
            <div className="container-x">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
                    <div className="lg:col-span-7">
                        <SectionLabel index="02">Perawatan</SectionLabel>
                        <WordReveal
                            id="perawatan-title"
                            text="Perawatan yang disesuaikan dengan kulit Anda, bukan dengan tren."
                            highlight="kulit Anda,"
                            className="mt-6 font-display text-display-md text-stone-900"
                        />
                    </div>
                    <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.15}>
                        <p className="text-stone-600">
                            Setiap kunjungan pertama diawali analisis kulit bersama dokter. Harga yang tertera adalah harga mulai per sesi. Dokter akan menjelaskan rinciannya sebelum tindakan.
                        </p>
                    </Reveal>
                </div>

                <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-14">
                    {/* Foto kapsul yang mengikuti pilihan (desktop) */}
                    <div className="hidden lg:col-span-5 lg:block">
                        <div className="sticky top-28">
                            <div className="relative mx-auto aspect-[4/5] max-w-md overflow-hidden rounded-[999px] bg-rose-100">
                                <AnimatePresence initial={false}>
                                    <m.div
                                        key={active.id}
                                        className="absolute inset-0"
                                        initial={{ opacity: 0, scale: 1.06 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.7, ease: EASE }}
                                    >
                                        <Img image={active.image} sizes="30vw" />
                                    </m.div>
                                </AnimatePresence>
                                <div className="absolute inset-x-0 bottom-0 flex justify-center pb-10">
                                    <span className="inline-flex items-center gap-2 rounded-full bg-stone-50/90 px-4 py-2 text-sm font-medium text-stone-900 shadow-sm backdrop-blur-sm">
                                        <ServiceIcon name={active.icon} className="size-4 text-rose-500" />
                                        {active.title}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <ul className="border-t border-stone-200 lg:col-span-7">
                        {services.map((service, i) => {
                            const open = service.id === openId;
                            const panelId = `perawatan-panel-${service.id}`;
                            return (
                                <Reveal as="li" key={service.id} delay={(i % 4) * 0.06} className="border-b border-stone-200">
                                    <h3>
                                        <button
                                            type="button"
                                            aria-expanded={open}
                                            aria-controls={panelId}
                                            onClick={() => setOpenId(open ? null : service.id)}
                                            className="group flex w-full items-center gap-4 py-6 text-left sm:gap-6"
                                        >
                                            <span className={cn('grid size-11 shrink-0 place-items-center rounded-full transition-colors duration-300', open ? 'bg-rose-500 text-stone-50' : 'bg-rose-50 text-rose-500 group-hover:bg-rose-100')}>
                                                <ServiceIcon name={service.icon} className="size-5" />
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                                    <span className="font-display text-[1.35rem] leading-tight text-stone-900 sm:text-[1.6rem]">{service.title}</span>
                                                    {service.featured && (
                                                        <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-[0.68rem] font-semibold tracking-wide text-gold-700 uppercase">Paling diminati</span>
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
                                                className="overflow-hidden"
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
                                                                <li key={f} className="rounded-full bg-rose-50 px-3 py-1 ring-1 ring-rose-100">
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
