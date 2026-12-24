import { AnimatePresence, m } from 'framer-motion';
import { ArrowUpRight, CalendarDays, Check, Clock4, MapPin } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { track, trackWhatsapp } from '@/lib/analytics';
import { formatTanggal, hariTersedia, PILIH_PERAWATAN_EVENT, sameDay, slotUntuk } from '@/lib/reservasi';
import { cn, EASE, formatRupiah, whatsappUrl } from '@/lib/utils';
import type { Service, Site } from '@/types';
import { Reveal, SeruniMark, ServiceIcon, WhatsappIcon } from './primitives';

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
    return (
        <fieldset className="min-w-0">
            <legend className="flex items-center gap-3 text-sm font-semibold text-stone-900">
                <span className="grid size-6 place-items-center rounded-full bg-rose-500 text-[0.7rem] text-stone-50">{n}</span>
                {title}
            </legend>
            <div className="mt-4">{children}</div>
        </fieldset>
    );
}

/**
 * Reservasi tiga langkah: perawatan → tanggal → jam. Hasilnya dikirim
 * sebagai pesan WhatsApp yang sudah terisi; admin klinik yang mengonfirmasi.
 */
export function Reservasi({ services, site }: { services: Service[]; site: Site }) {
    const now = useMemo(() => new Date(), []);
    const days = useMemo(() => hariTersedia(now, 14), [now]);
    const [slug, setSlug] = useState<string | null>(null);
    const [day, setDay] = useState<Date | null>(days[0] ?? null);
    const [jam, setJam] = useState<string | null>(null);
    const [nama, setNama] = useState('');

    // Dipicu dari tombol "Reservasi perawatan ini" di section Perawatan.
    useEffect(() => {
        const onPick = (e: Event) => setSlug((e as CustomEvent<string>).detail);
        window.addEventListener(PILIH_PERAWATAN_EVENT, onPick);
        return () => window.removeEventListener(PILIH_PERAWATAN_EVENT, onPick);
    }, []);

    const slots = day ? slotUntuk(day, now) : [];
    // Jam yang dipilih bisa tidak berlaku lagi setelah tanggal diganti.
    useEffect(() => {
        if (jam && !slots.some((s) => s.label === jam && s.tersedia)) setJam(null);
    }, [day]); // eslint-disable-line react-hooks/exhaustive-deps

    if (!services.length) return null;

    const service = services.find((s) => s.slug === slug) ?? null;
    const ready = !!service && !!day && !!jam;
    const message = ready
        ? [
              `Halo ${site.name}, saya ingin reservasi:`,
              '',
              `• Perawatan: *${service.title}*`,
              `• Tanggal: *${formatTanggal(day)}*`,
              `• Jam: *${jam} WIB*`,
              nama.trim() ? `• Nama: ${nama.trim()}` : null,
              '',
              'Mohon konfirmasi ketersediaannya. Terima kasih.',
          ]
              .filter((l) => l !== null)
              .join('\n')
        : '';
    const wa = ready ? whatsappUrl(site.whatsappNumber, message) : null;

    return (
        <section id="reservasi" aria-labelledby="reservasi-title" className="grain relative overflow-hidden bg-plum-900 text-stone-50 section-y">
            <div aria-hidden className="ripple pointer-events-none absolute -top-40 -left-40 size-[44rem] rounded-full text-gold-300/60 [mask-image:radial-gradient(circle,black_20%,transparent_70%)]" />
            <SeruniMark className="pointer-events-none absolute -right-28 -bottom-28 size-[30rem] text-stone-50/[0.04]" />

            <div className="container-x relative z-[2] grid gap-12 lg:grid-cols-12 lg:gap-10">
                <Reveal className="min-w-0 lg:col-span-4">
                    <p className="flex items-center gap-3 text-[0.75rem] font-medium tracking-[0.18em] text-gold-300 uppercase">
                        <span className="font-display text-lg tracking-normal normal-case italic">03</span>
                        <span aria-hidden className="h-px w-10 bg-gold-400/70" />
                        Reservasi
                    </p>
                    <h2 id="reservasi-title" className="mt-6 font-display text-display-md text-stone-50">
                        Pilih waktu Anda, <span className="text-rose-300 italic">kami yang menyiapkan.</span>
                    </h2>
                    <p className="mt-6 max-w-sm text-pretty text-stone-300">
                        Tiga langkah, kurang dari semenit. Pilihan Anda dikirim ke admin kami lewat WhatsApp dan jadwal baru terkunci setelah admin mengonfirmasi.
                    </p>
                    <dl className="mt-10 space-y-4 text-sm text-stone-300">
                        {site.openingHours && (
                            <div className="flex gap-3">
                                <dt className="sr-only">Jam praktik</dt>
                                <Clock4 className="mt-0.5 size-4 shrink-0 text-gold-300" aria-hidden />
                                <dd>{site.openingHours}</dd>
                            </div>
                        )}
                        {site.address && (
                            <div className="flex gap-3">
                                <dt className="sr-only">Alamat</dt>
                                <MapPin className="mt-0.5 size-4 shrink-0 text-gold-300" aria-hidden />
                                <dd>{site.address}</dd>
                            </div>
                        )}
                    </dl>
                </Reveal>

                <Reveal delay={0.1} className="min-w-0 lg:col-span-8">
                    <form
                        onSubmit={(e) => e.preventDefault()}
                        className="rounded-[2rem] bg-stone-50 p-6 text-stone-900 shadow-[0_50px_100px_-50px_rgb(0_0_0/0.7)] sm:p-9"
                        aria-describedby="reservasi-catatan"
                    >
                        <div className="space-y-9">
                            <Step n={1} title="Pilih perawatan">
                                <div className="flex flex-wrap gap-2">
                                    {services.map((s) => {
                                        const on = s.slug === slug;
                                        return (
                                            <button
                                                key={s.id}
                                                type="button"
                                                aria-pressed={on}
                                                onClick={() => setSlug(s.slug)}
                                                className={cn(
                                                    'inline-flex items-center gap-2 rounded-full py-2 pr-4 pl-2.5 text-sm transition-colors duration-200',
                                                    on ? 'bg-plum-900 text-stone-50' : 'bg-stone-100 text-stone-700 ring-1 ring-stone-200 hover:ring-rose-300',
                                                )}
                                            >
                                                <span className={cn('grid size-6 place-items-center rounded-full', on ? 'bg-rose-500' : 'bg-stone-50')}>
                                                    {on ? <Check className="size-3.5" aria-hidden /> : <ServiceIcon name={s.icon} className="size-3.5 text-rose-500" />}
                                                </span>
                                                {s.title}
                                            </button>
                                        );
                                    })}
                                </div>
                            </Step>

                            <Step n={2} title="Pilih tanggal">
                                <div className="scrollbar-none -mx-6 flex snap-x gap-2 overflow-x-auto px-6 pb-1 sm:-mx-9 sm:px-9">
                                    {days.map((d) => {
                                        const on = !!day && sameDay(d, day);
                                        return (
                                            <button
                                                key={d.toISOString()}
                                                type="button"
                                                aria-pressed={on}
                                                aria-label={formatTanggal(d)}
                                                onClick={() => setDay(d)}
                                                className={cn(
                                                    'flex w-[4.25rem] shrink-0 snap-start flex-col items-center rounded-full py-3 transition-colors duration-200',
                                                    on ? 'bg-rose-500 text-stone-50' : 'bg-stone-100 text-stone-700 ring-1 ring-stone-200 hover:ring-rose-300',
                                                )}
                                            >
                                                <span className={cn('text-[0.68rem] font-semibold tracking-wide uppercase', on ? 'text-rose-100' : 'text-stone-500')}>
                                                    {sameDay(d, now) ? 'Hari ini' : formatTanggal(d, { weekday: 'short' })}
                                                </span>
                                                <span className="mt-1 font-display text-2xl leading-none">{d.getDate()}</span>
                                                <span className={cn('mt-1 text-[0.68rem]', on ? 'text-rose-100' : 'text-stone-500')}>{formatTanggal(d, { month: 'short' })}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </Step>

                            <Step n={3} title="Pilih jam">
                                <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                                    {slots.map((s) => {
                                        const on = s.label === jam;
                                        return (
                                            <button
                                                key={s.jam}
                                                type="button"
                                                disabled={!s.tersedia}
                                                aria-pressed={on}
                                                onClick={() => setJam(s.label)}
                                                className={cn(
                                                    'rounded-full py-2.5 text-sm tabular-nums transition-colors duration-200',
                                                    on && 'bg-rose-500 font-semibold text-stone-50',
                                                    !on && s.tersedia && 'bg-stone-100 text-stone-700 ring-1 ring-stone-200 hover:ring-rose-300',
                                                    !s.tersedia && 'cursor-not-allowed text-stone-300 line-through',
                                                )}
                                            >
                                                {s.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </Step>

                            <div>
                                <label htmlFor="reservasi-nama" className="text-sm font-semibold text-stone-900">
                                    Nama <span className="font-normal text-stone-500">(opsional)</span>
                                </label>
                                <input
                                    id="reservasi-nama"
                                    value={nama}
                                    onChange={(e) => setNama(e.target.value)}
                                    autoComplete="name"
                                    maxLength={80}
                                    placeholder="Nama untuk reservasi"
                                    className="mt-2 w-full rounded-full border-0 bg-stone-100 px-5 py-3 text-stone-900 ring-1 ring-stone-200 placeholder:text-stone-400 focus:ring-2 focus:ring-rose-400 focus:outline-none sm:max-w-sm"
                                />
                            </div>
                        </div>

                        {/* Ringkasan */}
                        <div className="mt-9 flex flex-col gap-5 rounded-3xl bg-rose-50 p-5 ring-1 ring-rose-100 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                            <AnimatePresence mode="wait" initial={false}>
                                <m.div
                                    key={`${slug}-${day?.toDateString()}-${jam}`}
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    transition={{ duration: 0.25, ease: EASE }}
                                    className="min-w-0"
                                    aria-live="polite"
                                >
                                    <p className="font-display text-lg leading-snug text-stone-900">{service ? service.title : 'Belum memilih perawatan'}</p>
                                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-stone-600">
                                        <span className="inline-flex items-center gap-1.5">
                                            <CalendarDays className="size-3.5 text-rose-500" aria-hidden />
                                            {day ? formatTanggal(day) : 'Tanggal'}
                                        </span>
                                        <span className="inline-flex items-center gap-1.5">
                                            <Clock4 className="size-3.5 text-rose-500" aria-hidden />
                                            {jam ? `${jam} WIB` : 'Jam belum dipilih'}
                                        </span>
                                        {service?.priceFrom && <span className="text-stone-500">· mulai {formatRupiah(service.priceFrom)}</span>}
                                    </p>
                                </m.div>
                            </AnimatePresence>
                            {wa ? (
                                <a
                                    href={wa}
                                    target="_blank"
                                    rel="noopener"
                                    onClick={() => {
                                        trackWhatsapp('reservasi', { service: service?.title });
                                        track('reservasi_kirim', { service: service?.title, jam });
                                    }}
                                    className="group inline-flex shrink-0 items-center justify-center gap-2.5 rounded-full bg-rose-500 py-3 pr-3 pl-6 font-semibold text-stone-50 transition-colors hover:bg-rose-600"
                                >
                                    <WhatsappIcon className="size-4" />
                                    Kirim reservasi
                                    <span className="grid size-7 place-items-center rounded-full bg-stone-50/20 transition-transform duration-300 group-hover:rotate-45">
                                        <ArrowUpRight className="size-4" aria-hidden />
                                    </span>
                                </a>
                            ) : (
                                <span className="inline-flex shrink-0 items-center justify-center rounded-full bg-stone-200 px-6 py-3.5 text-sm font-medium text-stone-500" aria-disabled="true">
                                    {!service ? 'Pilih perawatan dulu' : !jam ? 'Pilih jam dulu' : 'WhatsApp belum diatur'}
                                </span>
                            )}
                        </div>
                        <p id="reservasi-catatan" className="mt-4 text-xs leading-relaxed text-stone-500">
                            Slot belum terkunci sebelum dikonfirmasi admin. Mohon datang 10 menit lebih awal untuk konsultasi singkat.
                        </p>
                    </form>
                </Reveal>
            </div>
        </section>
    );
}
