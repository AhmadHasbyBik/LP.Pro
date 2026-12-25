import { AnimatePresence, m } from 'framer-motion';
import { ArrowUpRight, CalendarDays, Check, Clock4, MapPin } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { track, trackWhatsapp } from '@/lib/analytics';
import { bagian, tr } from '@/lib/i18n';
import { isiFormulir } from '@/lib/isi-formulir';
import { formatTanggal, hariTersedia, PILIH_PERAWATAN_EVENT, sameDay, slotUntuk } from '@/lib/reservasi';
import { cn, EASE, formatUang, whatsappUrl } from '@/lib/utils';
import type { Service, Site } from '@/types';
import { Aurora, Reveal, SeruniMark, ServiceIcon, IkonTanya } from './primitives';

function Step({ n, title, done, children }: { n: number; title: string; done: boolean; children: ReactNode }) {
    return (
        <fieldset className="min-w-0">
            <legend className="flex items-center gap-3 text-sm font-semibold text-stone-900">
                <span
                    className={cn(
                        'grid size-7 place-items-center rounded-full text-[0.72rem] transition-all duration-500 ease-soft',
                        done ? 'bg-gradient-to-br from-rose-400 to-rose-600 text-stone-50 shadow-[0_8px_18px_-8px_rgb(179_74_97/0.9)]' : 'bg-stone-100 text-stone-600 ring-1 ring-stone-300',
                    )}
                >
                    <AnimatePresence mode="wait" initial={false}>
                        <m.span key={done ? 'v' : 'n'} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ duration: 0.25 }}>
                            {done ? <Check className="size-3.5" aria-hidden /> : n}
                        </m.span>
                    </AnimatePresence>
                </span>
                {title}
                {done && <span className="sr-only">{tr('(sudah dipilih)')}</span>}
            </legend>
            <div className="mt-4">{children}</div>
        </fieldset>
    );
}

/**
 * Reservasi tiga langkah: perawatan → tanggal → jam. Hasilnya dikirim
 * sebagai pesan WhatsApp yang sudah terisi, atau lewat formulir kontak bila
 * nomor WhatsApp kosong; admin klinik yang mengonfirmasi.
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
              tr('Halo {0}, saya ingin reservasi:', site.name),
              '',
              tr('• Perawatan: *{0}*', service.title),
              tr('• Tanggal: *{0}*', formatTanggal(day)),
              tr('• Jam: *{0} WIB*', jam),
              nama.trim() ? tr('• Nama: {0}', nama.trim()) : null,
              '',
              tr('Mohon konfirmasi ketersediaannya. Terima kasih.'),
          ]
              .filter((l) => l !== null)
              .join('\n')
        : '';
    const wa = ready ? whatsappUrl(site.whatsappNumber, message) : null;

    return (
        <section id={bagian('reservasi')} aria-labelledby="reservasi-title" className="grain relative overflow-hidden bg-plum-900 text-stone-50 section-y">
            <Aurora tone="dark" />
            <div aria-hidden className="ripple pointer-events-none absolute -top-40 -left-40 size-[44rem] rounded-full text-gold-300/60 [mask-image:radial-gradient(circle,black_20%,transparent_70%)]" />
            <SeruniMark className="pointer-events-none absolute -right-28 -bottom-28 size-[30rem] text-stone-50/[0.04]" />

            <div className="container-x relative z-[2] grid gap-12 lg:grid-cols-12 lg:gap-10">
                <Reveal className="min-w-0 lg:col-span-4">
                    <p className="flex items-center gap-3 text-[0.75rem] font-medium tracking-[0.18em] text-gold-300 uppercase">
                        <span className="font-display text-lg tracking-normal normal-case italic">04</span>
                        <span aria-hidden className="h-px w-10 bg-gold-400/70" />
                        {tr('Reservasi')}
                    </p>
                    <h2 id="reservasi-title" className="mt-6 font-display text-display-md text-stone-50">
                        {tr('Pilih waktu Anda,')}{' '}<span className="text-rose-300 italic">{tr('kami yang menyiapkan.')}</span>
                    </h2>
                    <p className="mt-6 max-w-sm text-pretty text-stone-300">
                        {tr('Tiga langkah, kurang dari semenit. Pilihan Anda dikirim ke admin kami lewat WhatsApp dan jadwal baru terkunci setelah admin mengonfirmasi.')}
                    </p>
                    <dl className="mt-10 space-y-4 text-sm text-stone-300">
                        {site.openingHours && (
                            <div className="flex gap-3">
                                <dt className="sr-only">{tr('Jam praktik')}</dt>
                                <Clock4 className="mt-0.5 size-4 shrink-0 text-gold-300" aria-hidden />
                                <dd>{site.openingHours}</dd>
                            </div>
                        )}
                        {site.address && (
                            <div className="flex gap-3">
                                <dt className="sr-only">{tr('Alamat')}</dt>
                                <MapPin className="mt-0.5 size-4 shrink-0 text-gold-300" aria-hidden />
                                <dd>{site.address}</dd>
                            </div>
                        )}
                    </dl>
                </Reveal>

                <Reveal delay={0.1} className="min-w-0 lg:col-span-8">
                    <form
                        onSubmit={(e) => e.preventDefault()}
                        className="rounded-[2.25rem] bg-stone-50 p-6 text-stone-900 shadow-[0_50px_100px_-50px_rgb(0_0_0/0.7),0_0_0_1px_rgb(255_255_255/0.6),0_0_80px_-20px_rgb(179_74_97/0.35)] sm:p-9"
                        aria-describedby="reservasi-catatan"
                    >
                        {/* Indikator langkah: tiap ruas terisi lembut saat pilihannya selesai */}
                        <ol className="mb-9 grid grid-cols-3 gap-2 sm:gap-3" aria-label={tr('Kemajuan reservasi')}>
                            {[
                                { label: tr('Perawatan'), done: !!service },
                                { label: tr('Tanggal'), done: !!day },
                                { label: tr('Jam'), done: !!jam },
                            ].map((st) => (
                                <li key={st.label}>
                                    <div className="relative h-1.5 overflow-hidden rounded-full bg-stone-200/80">
                                        <m.div
                                            className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-rose-300 via-rose-500 to-gold-400"
                                            initial={false}
                                            animate={{ width: st.done ? '100%' : '0%' }}
                                            transition={{ type: 'spring', stiffness: 110, damping: 22 }}
                                        />
                                    </div>
                                    <p className={cn('mt-2.5 flex items-center gap-1.5 text-[0.68rem] font-semibold tracking-[0.14em] uppercase transition-colors duration-500', st.done ? 'text-rose-700' : 'text-stone-600')}>
                                        {st.done && <Check className="size-3" aria-hidden />}
                                        {st.label}
                                        <span className="sr-only">{st.done ? tr(': sudah dipilih') : tr(': belum dipilih')}</span>
                                    </p>
                                </li>
                            ))}
                        </ol>

                        <div className="space-y-9">
                            <Step n={1} title={tr('Pilih perawatan')} done={!!service}>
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
                                                    'relative inline-flex items-center gap-2 rounded-full py-2 pr-4 pl-2.5 text-sm transition-[color,box-shadow,transform] duration-300 active:scale-[0.97]',
                                                    on ? 'text-stone-50' : 'bg-stone-100 text-stone-700 ring-1 ring-stone-200 hover:-translate-y-px hover:ring-rose-300',
                                                )}
                                            >
                                                {on && <m.span layoutId="res-perawatan" className="absolute inset-0 rounded-full bg-gradient-to-br from-plum-800 to-plum-950 shadow-[0_12px_24px_-12px_rgb(24_12_19/0.8)]" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                                                <span className={cn('relative grid size-6 place-items-center rounded-full transition-colors', on ? 'bg-rose-500' : 'bg-stone-50')}>
                                                    {on ? <Check className="size-3.5" aria-hidden /> : <ServiceIcon name={s.icon} className="size-3.5 text-rose-500" />}
                                                </span>
                                                <span className="relative">{s.title}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </Step>

                            <Step n={2} title={tr('Pilih tanggal')} done={!!day}>
                                <div className="scrollbar-none -mx-6 flex snap-x scroll-px-6 gap-2 overflow-x-auto px-6 py-2 sm:-mx-9 sm:scroll-px-9 sm:px-9">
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
                                                    'relative flex w-[4.25rem] shrink-0 snap-start flex-col items-center rounded-full py-3 transition-[color,transform] duration-300 active:scale-[0.96]',
                                                    on ? 'text-stone-50' : 'bg-stone-100 text-stone-700 ring-1 ring-stone-200 hover:-translate-y-0.5 hover:ring-rose-300',
                                                )}
                                            >
                                                {on && <m.span layoutId="res-tanggal" className="absolute inset-0 rounded-full bg-gradient-to-b from-rose-400 to-rose-600 shadow-[0_8px_16px_-8px_rgb(179_74_97/0.9)]" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                                                <span className={cn('relative text-[0.68rem] font-semibold tracking-wide uppercase', on ? 'text-rose-50' : 'text-stone-600')}>
                                                    {sameDay(d, now) ? tr('Hari ini') : formatTanggal(d, { weekday: 'short' })}
                                                </span>
                                                <span className="relative mt-1 font-display text-2xl leading-none">{d.getDate()}</span>
                                                <span className={cn('relative mt-1 text-[0.68rem]', on ? 'text-rose-50' : 'text-stone-600')}>{formatTanggal(d, { month: 'short' })}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </Step>

                            <Step n={3} title={tr('Pilih jam')} done={!!jam}>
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
                                                    'relative rounded-full py-2.5 text-sm tabular-nums transition-[color,transform] duration-300',
                                                    on && 'font-semibold text-stone-50',
                                                    !on && s.tersedia && 'bg-stone-100 text-stone-700 ring-1 ring-stone-200 hover:-translate-y-px hover:ring-rose-300 active:scale-[0.96]',
                                                    !s.tersedia && 'cursor-not-allowed text-stone-400 line-through',
                                                )}
                                            >
                                                {on && <m.span layoutId="res-jam" className="absolute inset-0 rounded-full bg-gradient-to-br from-rose-400 to-rose-600 shadow-[0_10px_22px_-10px_rgb(179_74_97/0.95)]" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                                                <span className="relative">{s.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </Step>

                            <div>
                                <label htmlFor="reservasi-nama" className="block text-sm font-semibold text-stone-900">
                                    {tr('Nama')}{' '}<span className="font-normal text-stone-500">{tr('(opsional)')}</span>
                                </label>
                                <input
                                    id="reservasi-nama"
                                    value={nama}
                                    onChange={(e) => setNama(e.target.value)}
                                    autoComplete="name"
                                    maxLength={80}
                                    placeholder={tr('Nama untuk reservasi')}
                                    className="mt-2 w-full rounded-full border-0 bg-stone-100 px-5 py-3 text-stone-900 ring-1 ring-stone-200 placeholder:text-stone-400 focus:ring-2 focus:ring-rose-400 focus:outline-none sm:max-w-sm"
                                />
                            </div>
                        </div>

                        {/* Ringkasan */}
                        <div
                            className={cn(
                                'relative mt-10 flex flex-col gap-5 overflow-hidden rounded-[1.75rem] p-5 transition-[background-color,box-shadow] duration-700 ease-soft sm:flex-row sm:items-center sm:justify-between sm:p-6',
                                ready ? 'bg-gradient-to-br from-plum-800 to-plum-950 text-stone-50 shadow-[0_30px_60px_-30px_rgb(24_12_19/0.9)]' : 'bg-rose-50 ring-1 ring-rose-100',
                            )}
                        >
                            {/* Sobekan tiket: dua lekuk di sisi kiri & kanan */}
                            <span aria-hidden className="absolute top-1/2 -left-3 size-6 -translate-y-1/2 rounded-full bg-stone-50" />
                            <span aria-hidden className="absolute top-1/2 -right-3 size-6 -translate-y-1/2 rounded-full bg-stone-50" />
                            {ready && <span aria-hidden className="aurora -top-16 -right-10 size-48 bg-rose-500/40" />}
                            <AnimatePresence mode="wait" initial={false}>
                                <m.div
                                    key={`${slug}-${day?.toDateString()}-${jam}`}
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    transition={{ duration: 0.25, ease: EASE }}
                                    className="relative min-w-0"
                                    aria-live="polite"
                                >
                                    <p className={cn('text-[0.66rem] font-semibold tracking-[0.16em] uppercase', ready ? 'text-gold-300' : 'text-rose-700')}>{ready ? tr('Siap dikirim') : tr('Ringkasan reservasi')}</p>
                                    <p className={cn('mt-1 font-display text-lg leading-snug sm:text-xl', ready ? 'text-stone-50' : 'text-stone-900')}>{service ? service.title : tr('Belum memilih perawatan')}</p>
                                    <p className={cn('mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm', ready ? 'text-stone-300' : 'text-stone-600')}>
                                        <span className="inline-flex items-center gap-1.5">
                                            <CalendarDays className={cn('size-3.5', ready ? 'text-rose-300' : 'text-rose-500')} aria-hidden />
                                            {day ? formatTanggal(day) : tr('Tanggal')}
                                        </span>
                                        <span className="inline-flex items-center gap-1.5">
                                            <Clock4 className={cn('size-3.5', ready ? 'text-rose-300' : 'text-rose-500')} aria-hidden />
                                            {jam ? tr('{0} WIB', jam) : tr('Jam belum dipilih')}
                                        </span>
                                        {service?.priceFrom && <span className={ready ? 'text-gold-200' : 'text-stone-600'}>{tr('· mulai')}{' '}{formatUang(service.priceFrom)}</span>}
                                    </p>
                                </m.div>
                            </AnimatePresence>
                            {ready ? (
                                <a
                                    href={wa ?? `#${bagian('kontak')}`}
                                    target={wa ? '_blank' : undefined}
                                    rel="noopener"
                                    onClick={() => {
                                        if (wa) trackWhatsapp('reservasi', { service: service.title });
                                        else isiFormulir({ service: service.title, message, name: nama.trim() });
                                        track('reservasi_kirim', { service: service?.title, jam });
                                    }}
                                    className="btn-sheen group relative inline-flex shrink-0 items-center justify-center gap-2.5 rounded-full bg-gradient-to-br from-rose-400 to-rose-600 py-3 pr-3 pl-6 font-semibold text-stone-50 shadow-[0_16px_34px_-14px_rgb(207_108_127/0.95)] transition-shadow hover:shadow-[0_20px_40px_-12px_rgb(207_108_127/1)]"
                                >
                                    <IkonTanya wa={!!wa} className="size-4" />
                                    {tr('Kirim reservasi')}
                                    <span className="grid size-7 place-items-center rounded-full bg-stone-50/20 transition-transform duration-300 group-hover:rotate-45">
                                        <ArrowUpRight className="size-4" aria-hidden />
                                    </span>
                                </a>
                            ) : (
                                <span className="relative inline-flex shrink-0 items-center justify-center rounded-full bg-stone-200/80 px-6 py-3.5 text-sm font-medium text-stone-600" aria-disabled="true">
                                    {!service ? tr('Pilih perawatan dulu') : tr('Pilih jam dulu')}
                                </span>
                            )}
                        </div>
                        <p id="reservasi-catatan" className="mt-4 text-xs leading-relaxed text-stone-500">
                            {tr('Slot belum terkunci sebelum dikonfirmasi admin. Mohon datang 10 menit lebih awal untuk konsultasi singkat.')}
                        </p>
                    </form>
                </Reveal>
            </div>
        </section>
    );
}
