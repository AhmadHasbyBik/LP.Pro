import { animate, AnimatePresence, m, useInView, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight, Clock4, ScanFace } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import { bagian, tr } from '@/lib/i18n';
import { pilihPerawatan } from '@/lib/reservasi';
import { cn, EASE, formatUang } from '@/lib/utils';
import type { Service } from '@/types';
import { Aurora, Reveal, SectionLabel, ServiceIcon, trackSpotlight, WordReveal } from './primitives';

/* ------------------------------------------------------------------ */
/* Keluhan kulit → kata kunci. Rekomendasi dicari dari judul, ringkasan,
   deskripsi, dan fitur perawatan di admin, jadi otomatis mengikuti data
   perawatan yang aktif. Tambah/ubah kata kunci di sini bila perlu.      */
/* ------------------------------------------------------------------ */
type Pola = 'titik' | 'pori' | 'noda' | 'garis' | 'cahaya';

const KELUHAN: { id: string; label: string; kataKunci: string[]; dilihat: string; pola: Pola; penanda: string[] }[] = [
    {
        id: 'jerawat',
        label: tr('Jerawat & bekasnya'),
        kataKunci: ['jerawat', 'komedo', 'bekas', 'acne', 'blackhead', 'scar'],
        dilihat: tr('Dokter melihat jenis jerawat, area yang meradang, dan bekas yang tertinggal sebelum memilih tindakan.'),
        pola: 'titik',
        penanda: [tr('Area meradang'), tr('Komedo')],
    },
    {
        id: 'pori',
        label: tr('Pori & tekstur'),
        kataKunci: ['pori', 'tekstur', 'pores', 'texture'],
        dilihat: tr('Ukuran pori dan kehalusan permukaan dibaca per area wajah, karena dahi dan pipi sering berbeda.'),
        pola: 'pori',
        penanda: [tr('Pori melebar'), tr('Tekstur')],
    },
    {
        id: 'kusam',
        label: tr('Kusam & noda'),
        kataKunci: ['kusam', 'noda', 'flek', 'warna', 'dull', 'spots', 'tone'],
        dilihat: tr('Sebaran warna kulit dan noda dipetakan, termasuk yang belum tampak jelas oleh mata.'),
        pola: 'noda',
        penanda: [tr('Noda'), tr('Warna tidak rata')],
    },
    {
        id: 'kering',
        label: tr('Kering & dehidrasi'),
        kataKunci: ['kering', 'hidrasi', 'lembap', 'dry', 'hydrat'],
        dilihat: tr('Tingkat kelembapan dan garis halus akibat kulit kering ikut dinilai, bukan hanya yang terlihat di cermin.'),
        pola: 'garis',
        penanda: [tr('Garis halus'), tr('Kurang lembap')],
    },
    {
        id: 'rutin',
        label: tr('Perawatan rutin'),
        kataKunci: ['rutin', 'bulanan', 'relaksasi', 'routine', 'monthly'],
        dilihat: tr('Untuk kulit yang ingin dijaga, analisis singkat menentukan masker dan langkah yang cocok hari itu.'),
        pola: 'cahaya',
        penanda: [tr('Kondisi hari ini')],
    },
];

function rekomendasi(services: Service[], kataKunci: string[]): Service[] {
    const scored = services
        .map((s) => {
            const teks = [s.title, s.summary, s.description, ...s.features].filter(Boolean).join(' ').toLowerCase();
            const skor = kataKunci.reduce((n, k) => n + (teks.includes(k) ? 1 : 0), 0);
            return { s, skor };
        })
        .filter((x) => x.skor > 0)
        .sort((a, b) => b.skor - a.skor);
    if (scored.length) return scored.slice(0, 3).map((x) => x.s);
    // Tidak ada yang cocok: tawarkan perawatan unggulan sebagai titik awal.
    const featured = services.find((s) => s.featured) ?? services[0];
    return featured ? [featured] : [];
}

/* ------------------------------------------------------------------ */
/* Ilustrasi kulit (SVG): titik-titik ditentukan acak tapi tetap        */
/* ------------------------------------------------------------------ */
function acak(seed: number) {
    let t = seed;
    return () => {
        t = (t * 9301 + 49297) % 233280;
        return t / 233280;
    };
}

type Mark = { x: number; y: number; r: number; d?: string };

function buatPenanda(pola: Pola): Mark[] {
    const r = acak(pola.length * 97 + pola.charCodeAt(0));
    switch (pola) {
        case 'titik':
            return Array.from({ length: 12 }, (_, i) => ({ x: (i % 2 ? 230 : 80) + r() * 100, y: 110 + r() * 150, r: 4 + r() * 7 }));
        case 'pori':
            return Array.from({ length: 70 }, () => ({ x: 70 + r() * 260, y: 70 + r() * 150, r: 1.4 + r() * 1.8 }));
        case 'noda':
            return Array.from({ length: 6 }, () => ({ x: 80 + r() * 240, y: 100 + r() * 170, r: 16 + r() * 26 }));
        case 'garis':
            return Array.from({ length: 7 }, (_, i) => {
                const x = 70 + i * 40 + r() * 10;
                const y = 120 + r() * 160;
                return { x, y, r: 0, d: `M${x} ${y} q ${14 + r() * 10} ${-10 - r() * 8} ${32 + r() * 14} ${-2 + r() * 6}` };
            });
        case 'cahaya':
            return [
                { x: 130, y: 170, r: 70 },
                { x: 280, y: 200, r: 80 },
                { x: 200, y: 300, r: 60 },
            ];
    }
}

function Kulit({ pola, mode, uid }: { pola: Pola; mode: 'mata' | 'lensa'; uid: string }) {
    const marks = useMemo(() => buatPenanda(pola), [pola]);
    const lensa = mode === 'lensa';
    const f = `${uid}-${mode}`;
    return (
        <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
            <defs>
                <radialGradient id={`${f}-bg`} cx="38%" cy="32%" r="80%">
                    {lensa ? (
                        <>
                            <stop offset="0%" stopColor="#5f2534" />
                            <stop offset="55%" stopColor="#2e1824" />
                            <stop offset="100%" stopColor="#180c13" />
                        </>
                    ) : (
                        <>
                            <stop offset="0%" stopColor="#f8e3db" />
                            <stop offset="60%" stopColor="#efc9bd" />
                            <stop offset="100%" stopColor="#e2b0a3" />
                        </>
                    )}
                </radialGradient>
                <filter id={`${f}-tex`} x="0" y="0" width="100%" height="100%">
                    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" />
                    <feColorMatrix values={lensa ? '0 0 0 0 0.93  0 0 0 0 0.74  0 0 0 0 0.77  0 0 0 0.16 0' : '0 0 0 0 0.55  0 0 0 0 0.32  0 0 0 0 0.28  0 0 0 0.2 0'} />
                    <feComposite in2="SourceGraphic" operator="in" />
                </filter>
                <radialGradient id={`${f}-glow`}>
                    <stop offset="0%" stopColor={lensa ? '#e2bf8b' : '#d9988a'} stopOpacity={lensa ? 0.85 : 0.45} />
                    <stop offset="100%" stopColor={lensa ? '#e2bf8b' : '#d9988a'} stopOpacity="0" />
                </radialGradient>
                <filter id={`${f}-soft`} x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="2.2" />
                </filter>
                <radialGradient id={`${f}-sheen`} cx="35%" cy="25%" r="45%">
                    <stop offset="0%" stopColor="#fff" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#fff" stopOpacity="0" />
                </radialGradient>
                {lensa && (
                    <pattern id={`${f}-grid`} width="16" height="16" patternUnits="userSpaceOnUse">
                        <circle cx="1" cy="1" r="0.9" fill="#edbcc4" opacity="0.28" />
                    </pattern>
                )}
            </defs>
            <rect width="400" height="400" fill={`url(#${f}-bg)`} />
            <rect width="400" height="400" fill="#fff" filter={`url(#${f}-tex)`} />
            {lensa && <rect width="400" height="400" fill={`url(#${f}-grid)`} />}
            {/* kilau lembut kulit */}
            {!lensa && <rect width="400" height="400" fill={`url(#${f}-sheen)`} />}

            <g filter={lensa ? undefined : `url(#${f}-soft)`}>
                {marks.map((mk, i) => {
                    const key = `${pola}-${i}`;
                    const delay = lensa ? 0.15 + i * (pola === 'pori' ? 0.006 : 0.05) : 0;
                    const anim = {
                        initial: { opacity: 0, scale: 0.4 },
                        animate: { opacity: 1, scale: 1 },
                        transition: { duration: 0.6, ease: EASE, delay },
                        style: { transformOrigin: `${mk.x}px ${mk.y}px`, transformBox: 'view-box' as const },
                    };
                    if (pola === 'garis') {
                        return <m.path key={key} d={mk.d} fill="none" stroke={lensa ? '#e2bf8b' : '#b98478'} strokeWidth={lensa ? 2 : 1.2} strokeLinecap="round" opacity={lensa ? 1 : 0.55} {...anim} />;
                    }
                    if (pola === 'cahaya' || pola === 'noda') {
                        return <m.circle key={key} cx={mk.x} cy={mk.y} r={mk.r} fill={`url(#${f}-glow)`} {...anim} />;
                    }
                    if (pola === 'pori') {
                        return <m.circle key={key} cx={mk.x} cy={mk.y} r={mk.r} fill={lensa ? '#edbcc4' : '#b07a6f'} opacity={lensa ? 0.9 : 0.4} {...anim} />;
                    }
                    return (
                        <m.g key={key} {...anim}>
                            <circle cx={mk.x} cy={mk.y} r={lensa ? mk.r : mk.r * 0.8} fill={lensa ? '#e095a2' : '#cf8a7d'} opacity={lensa ? 0.9 : 0.5} />
                            {lensa && <circle cx={mk.x} cy={mk.y} r={mk.r + 7} fill="none" stroke="#edbcc4" strokeWidth="0.8" opacity="0.7" />}
                        </m.g>
                    );
                })}
            </g>
        </svg>
    );
}

/* ------------------------------------------------------------------ */
/* Pembanding geser: "dilihat mata" ↔ "lensa analisis"                  */
/* ------------------------------------------------------------------ */
function Pembanding({ pola, penanda }: { pola: Pola; penanda: string[] }) {
    const uid = useId().replace(/:/g, '');
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { once: true, margin: '0px 0px -25% 0px' });
    const reduce = useReducedMotion();
    const [pos, setPos] = useState(50);
    const dragging = useRef(false);
    const touched = useRef(false);

    // Petunjuk singkat saat pertama terlihat: garis bergeser sendiri.
    useEffect(() => {
        if (!inView || reduce) return;
        const controls = animate(50, [50, 72, 30, 50], {
            duration: 2.6,
            ease: 'easeInOut',
            delay: 0.5,
            onUpdate: (v) => !touched.current && setPos(v),
        });
        return () => controls.stop();
    }, [inView, reduce]);

    const fromPointer = (e: ReactPointerEvent<HTMLDivElement>) => {
        const r = ref.current!.getBoundingClientRect();
        setPos(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)));
    };
    const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
        const step = e.shiftKey ? 10 : 5;
        const next = { ArrowLeft: pos - step, ArrowDown: pos - step, ArrowRight: pos + step, ArrowUp: pos + step, Home: 0, End: 100, PageDown: pos - 20, PageUp: pos + 20 }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        touched.current = true;
        setPos(Math.min(100, Math.max(0, next)));
    };

    return (
        <figure className="relative">
            <div
                ref={ref}
                className="relative aspect-square cursor-ew-resize touch-pan-y overflow-hidden rounded-[46%_54%_42%_58%/52%_44%_56%_48%] shadow-[0_60px_100px_-50px_rgb(70_27_39/0.65)] select-none"
                onPointerDown={(e) => {
                    dragging.current = true;
                    touched.current = true;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    fromPointer(e);
                }}
                onPointerMove={(e) => dragging.current && fromPointer(e)}
                onPointerUp={() => (dragging.current = false)}
                onPointerCancel={() => (dragging.current = false)}
            >
                <Kulit key={`mata-${pola}`} pola={pola} mode="mata" uid={uid} />
                <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${pos}%)` }}>
                    <Kulit key={`lensa-${pola}`} pola={pola} mode="lensa" uid={uid} />
                    {/* garis pindai yang menyapu pelan */}
                    <div aria-hidden className="absolute inset-x-0 h-24 animate-[scan_5s_ease-in-out_infinite] bg-gradient-to-b from-transparent via-rose-300/15 to-transparent" />
                    <div className="absolute right-[14%] bottom-[13%] flex flex-col items-end gap-2">
                        <AnimatePresence mode="popLayout">
                            {penanda.map((p, i) => (
                                <m.span
                                    key={`${pola}-${p}`}
                                    initial={{ opacity: 0, x: 12 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.5, ease: EASE, delay: 0.3 + i * 0.1 }}
                                    className="glass-dark flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-stone-50"
                                >
                                    <span className="size-1.5 rounded-full bg-gold-300 shadow-[0_0_10px_2px] shadow-gold-300/60" />
                                    {p}
                                </m.span>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>

                {/* label sisi */}
                <span className="glass absolute top-[16%] left-[10%] rounded-full px-3 py-1.5 text-[0.7rem] font-semibold tracking-[0.12em] text-stone-800 uppercase">{tr('Dilihat mata')}</span>
                <span className="glass-dark absolute top-[16%] right-[10%] rounded-full px-3 py-1.5 text-[0.7rem] font-semibold tracking-[0.12em] text-stone-50 uppercase">{tr('Lensa analisis')}</span>

                {/* pegangan geser */}
                <div aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-white/80 shadow-[0_0_18px_2px_rgb(255_255_255/0.6)]" style={{ left: `${pos}%` }} />
                <div
                    role="slider"
                    tabIndex={0}
                    aria-label={tr('Geser pembanding: dilihat mata dan lensa analisis')}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(pos)}
                    aria-valuetext={tr('{0}% area lensa analisis', Math.round(100 - pos))}
                    onKeyDown={onKey}
                    className="glass absolute top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-rose-700 transition-transform duration-300 hover:scale-105 focus-visible:scale-105"
                    style={{ left: `${pos}%` }}
                >
                    <span className="flex items-center">
                        <ChevronLeft className="size-4" aria-hidden />
                        <ChevronRight className="-ml-1 size-4" aria-hidden />
                    </span>
                </div>
            </div>
            <figcaption className="mt-5 text-center text-xs leading-relaxed text-stone-600">
                {tr('Ilustrasi cara kerja analisis kulit, bukan foto atau hasil pasien. Kondisi dan hasil setiap orang berbeda.')}
            </figcaption>
        </figure>
    );
}

/**
 * Pilih keluhan kulit → lensa analisis + rekomendasi perawatan dari data admin.
 */
export function Analisis({ services }: { services: Service[] }) {
    const [aktif, setAktif] = useState(KELUHAN[0]!.id);
    const keluhan = KELUHAN.find((k) => k.id === aktif) ?? KELUHAN[0]!;
    const saran = useMemo(() => rekomendasi(services, keluhan.kataKunci), [services, keluhan]);
    const groupRef = useRef<HTMLDivElement>(null);
    if (!services.length) return null;

    // Navigasi panah antar pilihan (pola radiogroup).
    const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
        const i = KELUHAN.findIndex((k) => k.id === aktif);
        const delta = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!delta) return;
        e.preventDefault();
        const next = KELUHAN[(i + delta + KELUHAN.length) % KELUHAN.length]!;
        setAktif(next.id);
        groupRef.current?.querySelector<HTMLButtonElement>(`[data-id="${next.id}"]`)?.focus();
    };

    return (
        <section id={bagian('analisis')} aria-labelledby="analisis-title" className="section-y relative overflow-hidden bg-gradient-to-b from-stone-50 via-rose-50/60 to-stone-50">
            <Aurora className="opacity-70" />
            <div className="container-x relative z-[2] grid gap-y-12 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-0">
                <Reveal className="order-2 mx-auto w-full max-w-md lg:order-none lg:col-span-5 lg:row-span-2 lg:row-start-1 lg:max-w-none lg:self-center">
                    <Pembanding pola={keluhan.pola} penanda={keluhan.penanda} />
                </Reveal>

                <div className="order-1 min-w-0 lg:order-none lg:col-span-6 lg:col-start-7 lg:row-start-1">
                    <SectionLabel index="02">{tr('Analisis kulit')}</SectionLabel>
                    <WordReveal id="analisis-title" text={tr('Lihat kulit Anda seperti dokter melihatnya.')} highlight={tr('dokter melihatnya.')} className="mt-6 font-display text-display-md text-stone-900" />
                    <Reveal delay={0.1}>
                        <p className="mt-6 max-w-lg text-stone-600">{tr('Pilih keluhan yang paling Anda rasakan. Kami tunjukkan apa yang dibaca saat analisis, dan perawatan yang biasanya dibahas bersama dokter.')}</p>
                    </Reveal>

                    <Reveal delay={0.15}>
                        <div ref={groupRef} role="radiogroup" aria-label={tr('Keluhan kulit')} onKeyDown={onKey} className="mt-8 flex flex-wrap gap-2">
                            {KELUHAN.map((k) => {
                                const on = k.id === aktif;
                                return (
                                    <button
                                        key={k.id}
                                        data-id={k.id}
                                        type="button"
                                        role="radio"
                                        aria-checked={on}
                                        tabIndex={on ? 0 : -1}
                                        onClick={() => setAktif(k.id)}
                                        className={cn('relative rounded-full px-4 py-2.5 text-sm font-medium transition-colors duration-300', on ? 'text-stone-50' : 'glass text-stone-700 hover:text-rose-700')}
                                    >
                                        {on && <m.span layoutId="keluhan-pill" className="absolute inset-0 rounded-full bg-gradient-to-br from-plum-800 to-plum-950 shadow-[0_12px_30px_-12px_rgb(24_12_19/0.7)]" transition={{ type: 'spring', stiffness: 320, damping: 30 }} />}
                                        <span className="relative">{k.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </Reveal>
                </div>

                <div className="order-3 min-w-0 lg:order-none lg:col-span-6 lg:col-start-7 lg:row-start-2">
                    <div className="min-h-[4.5rem] lg:mt-8" aria-live="polite">
                        <AnimatePresence mode="wait" initial={false}>
                            <m.p
                                key={keluhan.id}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.35, ease: EASE }}
                                className="flex max-w-lg gap-3 text-pretty text-stone-700"
                            >
                                <ScanFace className="mt-0.5 size-5 shrink-0 text-rose-500" strokeWidth={1.5} aria-hidden />
                                {keluhan.dilihat}
                            </m.p>
                        </AnimatePresence>
                    </div>

                    <p className="mt-6 text-[0.75rem] font-semibold tracking-[0.16em] text-stone-600 uppercase">{tr('Biasanya dibahas bersama dokter')}</p>
                    <ul className="mt-4 grid gap-3">
                        <AnimatePresence mode="popLayout" initial={false}>
                            {saran.map((s, i) => (
                                <m.li
                                    key={`${keluhan.id}-${s.id}`}
                                    layout
                                    initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
                                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                                    exit={{ opacity: 0, scale: 0.97, filter: 'blur(4px)' }}
                                    transition={{ duration: 0.5, ease: EASE, delay: i * 0.07 }}
                                >
                                    <button
                                        type="button"
                                        onPointerMove={trackSpotlight}
                                        onClick={() => pilihPerawatan(s.slug)}
                                        className="glass spotlight group flex w-full items-center gap-4 overflow-hidden rounded-[1.75rem] p-3 pr-4 text-left transition-transform duration-500 ease-soft hover:-translate-y-0.5 sm:p-4 sm:pr-5"
                                    >
                                        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-rose-100 to-rose-200/70 text-rose-600">
                                            <ServiceIcon name={s.icon} className="size-5" />
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block font-display text-lg leading-tight text-stone-900 sm:text-xl">{s.title}</span>
                                            <span className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-stone-600">
                                                {s.priceFrom ? <span>{tr('mulai')}{' '}{formatUang(s.priceFrom)}</span> : <span>{tr('Konsultasi')}</span>}
                                                {s.priceNote && (
                                                    <span className="inline-flex items-center gap-1">
                                                        <Clock4 className="size-3.5" aria-hidden />
                                                        {s.priceNote}
                                                    </span>
                                                )}
                                            </span>
                                        </span>
                                        <span className="sr-only sm:not-sr-only sm:text-sm sm:font-semibold sm:text-rose-700">{tr('Reservasi')}</span>
                                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-rose-500 text-stone-50 transition-transform duration-500 ease-soft group-hover:rotate-45">
                                            <ArrowUpRight className="size-4" aria-hidden />
                                        </span>
                                    </button>
                                </m.li>
                            ))}
                        </AnimatePresence>
                    </ul>
                </div>
            </div>
        </section>
    );
}
