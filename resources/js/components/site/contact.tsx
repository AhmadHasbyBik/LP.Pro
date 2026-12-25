import { useForm } from '@inertiajs/react';
import { AnimatePresence, m } from 'framer-motion';
import { ArrowUpRight, Clock, LoaderCircle, Mail, MapPin, Phone } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { track, trackWhatsapp } from '@/lib/analytics';
import { bagian, INGGRIS, tr } from '@/lib/i18n';
import { saatIsiFormulir } from '@/lib/isi-formulir';
import { cn, EASE, whatsappUrl } from '@/lib/utils';
import type { Service, Site } from '@/types';
import { Reveal, RoofMark, SectionLabel, SocialIcon, WhatsappIcon, WordReveal } from './primitives';

/** Google Maps dimuat hanya saat mendekati layar (lazy). */
function LazyMap({ src, title }: { src: string; title: string }) {
    const ref = useRef<HTMLDivElement>(null);
    const [load, setLoad] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setLoad(true);
                    io.disconnect();
                }
            },
            { rootMargin: '300px' },
        );
        io.observe(el);
        return () => io.disconnect();
    }, []);

    return (
        <div ref={ref} className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-stone-200 ring-1 ring-stone-300">
            {load ? (
                <iframe src={src} title={title} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 size-full border-0 saturate-[0.85]" allowFullScreen />
            ) : (
                <div className="absolute inset-0 grid place-items-center text-sm text-stone-600">{tr('Memuat peta…')}</div>
            )}
        </div>
    );
}

function Field({ label, error, hint, children, id, optional }: { label: string; error?: string; hint?: string; children: ReactNode; id: string; optional?: boolean }) {
    return (
        <div>
            <label htmlFor={id} className="flex items-baseline justify-between text-sm font-medium text-stone-800">
                {label}
                {optional && <span className="text-xs font-normal text-stone-500">{tr('opsional')}</span>}
            </label>
            <div className="mt-2">{children}</div>
            {error ? (
                <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm font-medium text-red-700">
                    {error}
                </p>
            ) : hint ? (
                <p id={`${id}-hint`} className="mt-1.5 text-xs text-stone-500">
                    {hint}
                </p>
            ) : null}
        </div>
    );
}

const inputClass = (hasError: boolean) =>
    cn(
        'block w-full rounded-xl border bg-stone-50 px-4 py-3.5 text-base text-stone-900 placeholder:text-stone-400 transition-[border-color,box-shadow] duration-300 outline-none',
        'focus:border-pine-500 focus:ring-4 focus:ring-pine-500/15',
        hasError ? 'border-red-600' : 'border-stone-300 hover:border-stone-400',
    );

export function Contact({ site, services }: { site: Site; services: Service[] }) {
    const [sentName, setSentName] = useState<string | null>(null);
    const startedAt = useRef(Date.now());
    const form = useForm({
        name: '',
        whatsapp: '',
        email: '',
        service: '',
        message: '',
        website: '', // honeypot
        started_at: 0,
    });

    // Isian dari tombol lain di halaman (kartu, kalkulator, reservasi).
    useEffect(
        () =>
            saatIsiFormulir(({ service, message, name }) => {
                setSentName(null);
                form.setData((lama) => ({ ...lama, service: service ?? lama.service, message: message ?? lama.message, name: name || lama.name }));
            }),
        [], // eslint-disable-line react-hooks/exhaustive-deps
    );

    const submit = (e: FormEvent) => {
        e.preventDefault();
        form.transform((data) => ({ ...data, started_at: startedAt.current }));
        form.post('/kontak', {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                setSentName(form.data.name.split(' ')[0] || form.data.name);
                track('generate_lead', { form: 'kontak', service: form.data.service || 'umum' });
                form.reset();
            },
            onError: () => {
                const first = document.querySelector<HTMLElement>('[aria-invalid="true"]');
                first?.focus();
            },
        });
    };

    const success = sentName !== null;
    const wa = whatsappUrl(site.whatsappNumber, site.whatsappMessage);
    const err = form.errors as Partial<Record<keyof typeof form.data, string>>;

    const info = [
        site.address && { icon: MapPin, label: tr('Kantor pemasaran'), value: site.address + (site.city ? `, ${site.city}` : ''), href: site.mapsUrl },
        site.whatsapp && { icon: WhatsappIcon, label: tr('WhatsApp'), value: site.whatsapp, href: wa, wa: true },
        site.phone && { icon: Phone, label: tr('Telepon'), value: site.phone, href: `tel:${site.phone.replace(/[^\d+]/g, '')}` },
        site.email && { icon: Mail, label: 'Email', value: site.email, href: `mailto:${site.email}` },
        site.openingHours && { icon: Clock, label: tr('Jam buka'), value: site.openingHours },
    ].filter(Boolean) as { icon: typeof MapPin; label: string; value: string; href?: string | null; wa?: boolean }[];

    return (
        <section id={bagian('kontak')} aria-labelledby="kontak-title" className="section-y relative bg-stone-100">
            <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-5">
                    <SectionLabel index="09">{tr('Kunjungi kami')}</SectionLabel>
                    <WordReveal id="kontak-title" text={tr('Lihat rumah contohnya langsung, kami temani.')} highlight={tr('langsung,')} className="mt-6 font-display text-display-md text-stone-900" />
                    <Reveal delay={0.1}>
                        <p className="mt-6 max-w-md text-stone-600">{tr('Pilih tipe unit dan jadwal yang Anda mau. Marketing kami konfirmasi lewat WhatsApp di hari yang sama, termasuk untuk kunjungan akhir pekan.')}</p>
                    </Reveal>

                    <ul className="mt-10 divide-y divide-stone-300 border-y border-stone-300">
                        {info.map((item, i) => {
                            const Icon = item.icon;
                            const content = (
                                <>
                                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-pine-600 text-stone-50">
                                        <Icon className="size-[1.1rem]" aria-hidden />
                                    </span>
                                    <span className="min-w-0">
                                        <span className="block text-xs tracking-[0.12em] text-stone-500 uppercase">{item.label}</span>
                                        <span className="block text-stone-900">{item.value}</span>
                                    </span>
                                    {item.href && <ArrowUpRight className="ml-auto size-4 shrink-0 text-stone-400 transition-transform group-hover:rotate-45 group-hover:text-pine-600" aria-hidden />}
                                </>
                            );
                            return (
                                <Reveal as="li" key={item.label} delay={i * 0.05}>
                                    {item.href ? (
                                        <a href={item.href} target={item.href.startsWith('http') ? '_blank' : undefined} rel="noopener" onClick={() => item.wa && trackWhatsapp('contact_info')} className="group flex items-center gap-4 py-4">
                                            {content}
                                        </a>
                                    ) : (
                                        <div className="flex items-center gap-4 py-4">{content}</div>
                                    )}
                                </Reveal>
                            );
                        })}
                    </ul>

                    {site.socials.length > 0 && (
                        <div className="mt-6 flex gap-2">
                            {site.socials.map((s) => (
                                <a key={s.key} href={s.url} target="_blank" rel="noopener" aria-label={s.label} className="grid size-11 place-items-center rounded-xl ring-1 ring-stone-300 transition-colors hover:bg-pine-600 hover:text-stone-50 hover:ring-pine-600">
                                    <SocialIcon name={s.key} className="size-[1.15rem]" />
                                </a>
                            ))}
                        </div>
                    )}

                    {site.mapsEmbedUrl && (
                        <div className="mt-10">
                            <LazyMap src={site.mapsEmbedUrl} title={tr('Lokasi {0} di Google Maps', site.name)} />
                        </div>
                    )}
                </div>

                <div className="lg:col-span-6 lg:col-start-7">
                    <div className="relative overflow-hidden rounded-[1.75rem] bg-stone-50 p-6 shadow-[0_40px_80px_-50px_rgb(25_24_21/0.45)] ring-1 ring-stone-200 sm:p-10 lg:sticky lg:top-28">
                        <AnimatePresence mode="wait" initial={false}>
                            {success ? (
                                <m.div
                                    key="sukses"
                                    initial={{ opacity: 0, y: 16 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -16 }}
                                    transition={{ duration: 0.5, ease: EASE }}
                                    className="flex min-h-[34rem] flex-col items-center justify-center text-center"
                                    role="status"
                                    aria-live="polite"
                                >
                                    <m.div className="relative grid h-28 w-24 place-items-center overflow-hidden bg-pine-600 pt-5 text-stone-50" initial={{ clipPath: 'polygon(0% 100%, 50% 100%, 100% 100%, 100% 100%, 0% 100%)' }} animate={{ clipPath: 'polygon(0% 22%, 50% 0%, 100% 22%, 100% 100%, 0% 100%)' }} transition={{ duration: 0.8, ease: EASE }}>
                                        <svg viewBox="0 0 24 24" className="size-10" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                                            <m.path d="M5 12.5 10 17.5 19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.5, ease: EASE }} />
                                        </svg>
                                    </m.div>
                                    <h3 className="mt-8 font-display text-display-sm text-stone-900">{tr('Terima kasih')}{sentName ? `, ${sentName}` : ''}.</h3>
                                    <p className="mt-3 max-w-sm text-stone-600">{tr('Permintaan Anda sudah kami terima. Marketing kami akan menghubungi lewat WhatsApp di hari yang sama untuk konfirmasi jadwal.')}</p>
                                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                                        {wa && (
                                            <a href={wa} target="_blank" rel="noopener" onClick={() => trackWhatsapp('form_success')} className="inline-flex items-center gap-2 rounded-xl bg-night-900 px-5 py-3 text-sm font-semibold text-stone-50 hover:bg-pine-600">
                                                <WhatsappIcon className="size-4" />{' '}{tr('Butuh cepat? Chat sekarang')}
                                            </a>
                                        )}
                                        <button type="button" onClick={() => { setSentName(null); startedAt.current = Date.now(); }} className="rounded-xl px-5 py-3 text-sm font-semibold text-stone-700 ring-1 ring-stone-300 hover:bg-stone-100">
                                            {tr('Kirim pesan lain')}
                                        </button>
                                    </div>
                                </m.div>
                            ) : (
                                <m.form
                                    key="form"
                                    onSubmit={submit}
                                    noValidate
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.35 }}
                                    className="space-y-5"
                                    aria-describedby="form-note"
                                >
                                    <div className="flex items-center justify-between gap-4 pb-2">
                                        <h3 className="font-display text-display-sm text-stone-900">{tr('Jadwalkan survei')}</h3>
                                        <RoofMark className="hidden h-8 w-9 text-sun-400 sm:block" />
                                    </div>

                                    {/* Honeypot: disembunyikan dari manusia & pembaca layar */}
                                    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
                                        <label htmlFor="website">{tr('Situs web')}</label>
                                        <input id="website" name="website" tabIndex={-1} autoComplete="off" value={form.data.website} onChange={(e) => form.setData('website', e.target.value)} />
                                    </div>

                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <Field id="name" label={tr('Nama')} error={err.name}>
                                            <input id="name" name="name" autoComplete="name" required value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} aria-invalid={!!err.name} aria-describedby={err.name ? 'name-error' : undefined} placeholder={tr('Nama Anda')} className={inputClass(!!err.name)} />
                                        </Field>
                                        <Field id="whatsapp" label={tr('Nomor WhatsApp')} error={err.whatsapp}>
                                            <input id="whatsapp" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" required value={form.data.whatsapp} onChange={(e) => form.setData('whatsapp', e.target.value)} aria-invalid={!!err.whatsapp} aria-describedby={err.whatsapp ? 'whatsapp-error' : undefined} placeholder={INGGRIS ? '(555) 555-0123' : '0812 3456 7890'} className={inputClass(!!err.whatsapp)} />
                                        </Field>
                                    </div>
                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <Field id="service" label={tr('Tipe unit yang diminati')} optional error={err.service}>
                                            <select id="service" name="service" value={form.data.service} onChange={(e) => form.setData('service', e.target.value)} className={cn(inputClass(!!err.service), 'appearance-none bg-[url("data:image/svg+xml,%3Csvg_xmlns=%27http://www.w3.org/2000/svg%27_viewBox=%270_0_20_20%27_fill=%27%236b665b%27%3E%3Cpath_d=%27M5.5_7.5_10_12l4.5-4.5%27_stroke=%27%236b665b%27_stroke-width=%271.6%27_fill=%27none%27/%3E%3C/svg%3E")] bg-[length:1.25rem] bg-[right_1rem_center] bg-no-repeat pr-11')}>
                                                <option value="">{tr('Pilih tipe unit…')}</option>
                                                {services.map((s) => (
                                                    <option key={s.id} value={s.title}>
                                                        {s.title}
                                                    </option>
                                                ))}
                                                <option value={tr('Lainnya')}>{tr('Belum yakin, minta saran')}</option>
                                            </select>
                                        </Field>
                                        <Field id="email" label="Email" optional error={err.email}>
                                            <input id="email" name="email" type="email" autoComplete="email" value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} aria-invalid={!!err.email} aria-describedby={err.email ? 'email-error' : undefined} placeholder={INGGRIS ? 'you@email.com' : 'nama@email.com'} className={inputClass(!!err.email)} />
                                        </Field>
                                    </div>
                                    <Field id="message" label={tr('Pesan')} error={err.message} hint={tr('Misal: rencana hari survei, KPR atau cash, dan jumlah anggota keluarga.')}>
                                        <textarea id="message" name="message" rows={5} required value={form.data.message} onChange={(e) => form.setData('message', e.target.value)} aria-invalid={!!err.message} aria-describedby={err.message ? 'message-error' : 'message-hint'} placeholder={tr('Saya ingin survei Sabtu pagi, rencana KPR dengan DP 20%…')} className={cn(inputClass(!!err.message), 'resize-y')} />
                                    </Field>

                                    <div className="flex flex-col-reverse items-stretch gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
                                        <p id="form-note" className="text-xs text-stone-500">{tr('Data Anda hanya dipakai untuk membalas pesan ini.')}</p>
                                        <button type="submit" disabled={form.processing} className="group inline-flex items-center justify-center gap-3 rounded-2xl bg-pine-600 py-3 pr-3 pl-6 font-semibold text-stone-50 transition-colors hover:bg-pine-700 disabled:cursor-wait disabled:opacity-80">
                                            {form.processing ? tr('Mengirim…') : tr('Kirim permintaan')}
                                            <span className="grid size-9 place-items-center rounded-xl bg-sun-400 text-night-950">
                                                {form.processing ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : <ArrowUpRight className="size-4 transition-transform duration-500 ease-soft group-hover:rotate-45" aria-hidden />}
                                            </span>
                                        </button>
                                    </div>
                                </m.form>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </section>
    );
}
