import { AnimatePresence, m, useInView, useReducedMotion } from 'framer-motion';
import { Baby, ChevronLeft, ChevronRight, Dumbbell, Footprints, Hand, House, Landmark, Trees, WavesHorizontal, WavesLadder } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { fasilitasDariGaleri, namaPendek, parseSpek } from '@/lib/spesifikasi';
import { bagian, LOKAL, tr } from '@/lib/i18n';
import { cn, EASE, formatHarga } from '@/lib/utils';
import type { PortfolioItem, Service, Site } from '@/types';
import { Img, Reveal, SectionLabel, WordReveal } from './primitives';
import { UnitActions } from './services';

/* ------------------------------------------------------------------ */
/* Geometri peta (koordinat viewBox 1200 × 760)                         */
/* ------------------------------------------------------------------ */
const W = 1200;
const H = 760;

type Box = { x: number; y: number; w: number; h: number; rotate?: number };

/** Slot blok rumah. Tipe unit dari admin mengisi slot berurutan. */
const CLUSTER_SLOTS: Box[] = [
    { x: 96, y: 84, w: 288, h: 168, rotate: -4 },
    { x: 566, y: 54, w: 286, h: 122 },
    { x: 948, y: 178, w: 180, h: 290, rotate: 3 },
    { x: 846, y: 548, w: 286, h: 156, rotate: -3 },
    { x: 66, y: 364, w: 232, h: 230, rotate: 2 },
    { x: 446, y: 618, w: 270, h: 108 },
];

/** Titik fasilitas. Foto galeri berkategori "Fasilitas" mengisi titik berurutan. */
const FACILITY_SLOTS = [
    { x: 822, y: 462 },
    { x: 548, y: 378 },
    { x: 470, y: 196 },
    { x: 876, y: 252 },
    { x: 382, y: 452 },
];

const BOULEVARD = 'M250 790 C256 690 300 622 392 584 C470 552 520 528 566 494';
const RING = { cx: 680, cy: 400, rx: 222, ry: 142 };
const SPURS = ['M520 318 L300 214', 'M680 258 L700 168', 'M900 404 L1004 370', 'M836 506 L930 602', 'M462 420 L282 470', 'M610 540 L590 630'];

function treeRing(): { x: number; y: number; r: number; tone: number }[] {
    const out: { x: number; y: number; r: number; tone: number }[] = [];
    for (let a = 0; a < 360; a += 13) {
        // Lewati sudut tempat jalan cabang keluar dari jalan lingkar.
        if ([1, 34, 117, 175, 207, 270].some((s) => Math.abs(((a - s + 540) % 360) - 180) > 168)) continue;
        const rad = (a * Math.PI) / 180;
        out.push({ x: RING.cx + Math.cos(rad) * (RING.rx + 26), y: RING.cy + Math.sin(rad) * (RING.ry + 24), r: 9 + (a % 3) * 2, tone: a % 3 });
    }
    // Deretan pohon di kiri-kanan boulevard
    for (let t = 0.04; t < 1; t += 0.11) {
        const x = (1 - t) ** 3 * 250 + 3 * (1 - t) ** 2 * t * 256 + 3 * (1 - t) * t ** 2 * 300 + t ** 3 * 392;
        const y = (1 - t) ** 3 * 790 + 3 * (1 - t) ** 2 * t * 690 + 3 * (1 - t) * t ** 2 * 622 + t ** 3 * 584;
        out.push({ x: x - 30, y, r: 10, tone: 0 }, { x: x + 30, y: y + 6, r: 9, tone: 1 });
    }
    // Sabuk hijau di tepi kawasan
    [
        [40, 300], [150, 720], [330, 40], [440, 60], [520, 40], [900, 60], [1000, 90], [1150, 120], [1160, 500], [780, 720], [1100, 735], [740, 600], [420, 330], [880, 140],
    ].forEach(([x, y], i) => out.push({ x, y, r: 12 + (i % 3) * 3, tone: i % 3 }));
    return out;
}

const TREES = treeRing();
const TREE_TONES = ['#2e7553', '#4f9170', '#7fb393'];

/** Baris rumah kecil (atap pelana) di dalam satu blok. */
function Houses({ box, active }: { box: Box; active: boolean }) {
    const cols = Math.max(2, Math.floor((box.w - 24) / 30));
    const rows = Math.max(2, Math.floor((box.h - 22) / 36));
    const offX = box.x + (box.w - cols * 30) / 2 + 4;
    const offY = box.y + (box.h - rows * 36) / 2 + 8;
    const houses = [];
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const x = offX + c * 30;
            const y = offY + r * 36 + (r % 2) * 2;
            houses.push(
                <g key={`${r}-${c}`}>
                    <rect x={x} y={y + 8} width={22} height={13} rx={1.5} fill="#f8f7f3" />
                    <path d={`M${x - 2} ${y + 9} L${x + 11} ${y} L${x + 24} ${y + 9} Z`} fill={active ? '#d9942a' : '#1d4b37'} style={{ transition: 'fill .5s' }} />
                </g>,
            );
        }
    }
    return <g>{houses}</g>;
}

/* ------------------------------------------------------------------ */
/* Ikon fasilitas: ditebak dari judul foto                              */
/* ------------------------------------------------------------------ */
function facilityIcon(title: string): LucideIcon {
    const t = title.toLowerCase();
    if (/kolam|renang|pool|club/.test(t)) return WavesLadder;
    if (/jogging|lari|track|sepeda/.test(t)) return Footprints;
    if (/danau|telaga|situ/.test(t)) return WavesHorizontal;
    if (/bermain|anak|playground/.test(t)) return Baby;
    if (/olahraga|lapangan|basket|futsal|tenis|gym|fitness/.test(t)) return Dumbbell;
    if (/masjid|mushola|musala|ibadah/.test(t)) return Landmark;
    return Trees;
}

type Spot =
    | { key: string; kind: 'unit'; x: number; y: number; label: string; service: Service; box: Box; letter: string }
    | { key: string; kind: 'fasilitas'; x: number; y: number; label: string; item: PortfolioItem; Icon: LucideIcon };

/* ------------------------------------------------------------------ */
/* Ilustrasi masterplan (SVG, dekoratif; interaksi lewat tombol HTML)   */
/* ------------------------------------------------------------------ */
function MapArt({ spots, active, hover, show }: { spots: Spot[]; active: string; hover: string | null; show: boolean }) {
    const reduce = useReducedMotion();
    // Seluruh peta "dibangun" sekaligus saat petanya terlihat: jalan tergambar, blok muncul bergantian.
    const draw = (delay: number) =>
        reduce
            ? {}
            : {
                  initial: { pathLength: 0 },
                  animate: show ? { pathLength: 1 } : undefined,
                  transition: { duration: 1.6, ease: EASE, delay },
              };
    const pop = (delay: number) =>
        reduce
            ? {}
            : {
                  initial: { opacity: 0, scale: 0.85 },
                  animate: show ? { opacity: 1, scale: 1 } : undefined,
                  transition: { duration: 0.7, ease: EASE, delay },
              };

    return (
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
            <defs>
                <pattern id="sp-contour" width="44" height="44" patternUnits="userSpaceOnUse">
                    <path d="M0 22 Q11 14 22 22 T44 22" fill="none" stroke="#c9d6bd" strokeWidth="1" />
                </pattern>
                <radialGradient id="sp-glow">
                    <stop offset="0" stopColor="#f5c76a" stopOpacity=".55" />
                    <stop offset="1" stopColor="#f5c76a" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="sp-lake" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#b7dcd2" />
                    <stop offset="1" stopColor="#80b8ad" />
                </linearGradient>
            </defs>

            {/* tanah + garis kontur */}
            <rect width={W} height={H} fill="#e4ead8" />
            <rect width={W} height={H} fill="url(#sp-contour)" opacity=".7" />
            <path
                d="M60 60 L520 26 L1150 70 L1176 360 L1160 724 L700 742 L300 750 L40 712 L26 330 Z"
                fill="#d7e4cd"
                stroke="#a9bf9b"
                strokeWidth="2"
                strokeDasharray="10 8"
            />

            {/* jalan: boulevard, jalan lingkar, cabang */}
            <g fill="none" strokeLinecap="round">
                <m.path d={BOULEVARD} stroke="#cdc8bb" strokeWidth="34" {...draw(0)} />
                <m.path d={BOULEVARD} stroke="#f8f7f3" strokeWidth="28" {...draw(0)} />
                <m.path d={BOULEVARD} stroke="#7fb393" strokeWidth="6" {...draw(0.1)} />
                <m.ellipse cx={RING.cx} cy={RING.cy} rx={RING.rx} ry={RING.ry} stroke="#cdc8bb" strokeWidth="24" {...draw(0.3)} />
                <m.ellipse cx={RING.cx} cy={RING.cy} rx={RING.rx} ry={RING.ry} stroke="#f8f7f3" strokeWidth="19" {...draw(0.3)} />
                {SPURS.map((d, i) => (
                    <g key={d}>
                        <m.path d={d} stroke="#cdc8bb" strokeWidth="18" {...draw(0.6 + i * 0.06)} />
                        <m.path d={d} stroke="#f8f7f3" strokeWidth="14" {...draw(0.6 + i * 0.06)} />
                    </g>
                ))}
            </g>

            {/* danau resapan + jogging track */}
            <m.g {...pop(0.4)} style={{ transformOrigin: `${RING.cx}px ${RING.cy}px` }}>
                <ellipse cx={RING.cx} cy={RING.cy} rx={RING.rx - 34} ry={RING.ry - 30} fill="#c7dcc0" />
                <path
                    d="M560 392 C560 330 640 300 702 306 C770 312 812 346 806 398 C800 452 742 476 680 472 C612 468 560 446 560 392 Z"
                    fill="url(#sp-lake)"
                />
                <path d="M600 380 q14 -6 28 0 t28 0 M690 420 q14 -6 28 0 t28 0 M640 440 q12 -5 24 0" fill="none" stroke="#e7f3ef" strokeWidth="2" strokeLinecap="round" opacity=".8" />
                <ellipse cx={RING.cx} cy={RING.cy} rx={RING.rx - 46} ry={RING.ry - 40} fill="none" stroke="#f8f7f3" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
            </m.g>

            {/* ilustrasi fasilitas di sekitar danau */}
            <m.g {...pop(0.7)}>
                {/* clubhouse + kolam */}
                <rect x="790" y="470" width="58" height="30" rx="4" fill="#f8f7f3" stroke="#cdc8bb" />
                <path d="M786 472 L819 452 L852 472 Z" fill="#a86c17" />
                <rect x="796" y="506" width="46" height="18" rx="4" fill="#8fd0d6" />
                {/* taman bermain */}
                <circle cx="470" cy="196" r="34" fill="#c3dbb5" />
                <circle cx="470" cy="196" r="18" fill="#f0e3c4" />
                {/* lapangan */}
                <rect x="846" y="230" width="60" height="40" rx="3" fill="#b9d7a8" stroke="#f8f7f3" strokeWidth="2" />
                <path d="M876 230 V270" stroke="#f8f7f3" strokeWidth="2" />
                {/* plaza */}
                <circle cx="382" cy="452" r="22" fill="#efe9d8" stroke="#cdc8bb" />
            </m.g>

            {/* gerbang + pos keamanan */}
            <m.g {...pop(0.2)}>
                <rect x="200" y="712" width="20" height="22" rx="3" fill="#1d4b37" />
                <rect x="280" y="712" width="20" height="22" rx="3" fill="#1d4b37" />
                <path d="M196 712 L250 692 L304 712" fill="none" stroke="#1d4b37" strokeWidth="6" strokeLinejoin="round" />
                {!reduce && (
                    <circle cx="250" cy="726" r="10" fill="none" stroke="#eeb043" strokeWidth="2">
                        <animate attributeName="r" values="8;26" dur="2.4s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values=".9;0" dur="2.4s" repeatCount="indefinite" />
                    </circle>
                )}
                <circle cx="250" cy="726" r="6" fill="#eeb043" />
            </m.g>

            {/* kavling tahap berikutnya (slot yang belum terisi tipe unit) */}
            {CLUSTER_SLOTS.slice(spots.filter((s) => s.kind === 'unit').length).map((box, i) => {
                const cx = box.x + box.w / 2;
                const cy = box.y + box.h / 2;
                return (
                    <m.g key={`kosong-${i}`} {...pop(0.9 + i * 0.08)} style={{ transformOrigin: `${cx}px ${cy}px` }}>
                        <g transform={box.rotate ? `rotate(${box.rotate} ${cx} ${cy})` : undefined}>
                        <rect x={box.x} y={box.y} width={box.w} height={box.h} rx="18" fill="#e9eedf" stroke="#a9bf9b" strokeWidth="2" strokeDasharray="8 7" />
                        {Array.from({ length: Math.max(2, Math.floor((box.h - 30) / 34)) }, (_, r) => (
                            <path key={r} d={`M${box.x + 22} ${box.y + 30 + r * 34}H${box.x + box.w - 22}`} stroke="#c9d6bd" strokeWidth="2" strokeDasharray="22 8" />
                        ))}
                        </g>
                    </m.g>
                );
            })}

            {/* bayangan awan yang melintas pelan */}
            {!reduce && (
                <g fill="#132f24" opacity=".06" className="pointer-events-none">
                    <ellipse cx="200" cy="200" rx="160" ry="70">
                        <animateTransform attributeName="transform" type="translate" values="-200 0; 1300 60" dur="48s" repeatCount="indefinite" />
                    </ellipse>
                    <ellipse cx="0" cy="560" rx="200" ry="80">
                        <animateTransform attributeName="transform" type="translate" values="-300 0; 1400 -80" dur="64s" begin="-20s" repeatCount="indefinite" />
                    </ellipse>
                </g>
            )}

            {/* blok rumah per tipe unit */}
            {spots.map((spot, i) => {
                if (spot.kind !== 'unit') return null;
                const { box } = spot;
                const isActive = spot.key === active;
                const isHover = spot.key === hover;
                const cx = box.x + box.w / 2;
                const cy = box.y + box.h / 2;
                return (
                    <m.g key={spot.key} {...pop(0.5 + i * 0.08)} style={{ transformOrigin: `${cx}px ${cy}px` }}>
                        <g transform={box.rotate ? `rotate(${box.rotate} ${cx} ${cy})` : undefined}>
                            {isActive && <ellipse cx={cx} cy={cy} rx={box.w * 0.75} ry={box.h * 0.85} fill="url(#sp-glow)" />}
                            <rect
                                x={box.x}
                                y={box.y}
                                width={box.w}
                                height={box.h}
                                rx="18"
                                fill={isActive ? '#fdf0d2' : isHover ? '#e3efdc' : '#c6dcc4'}
                                stroke={isActive ? '#eeb043' : isHover ? '#4f9170' : '#9dbf95'}
                                strokeWidth={isActive ? 4 : 2}
                                style={{ transition: 'fill .4s, stroke .4s' }}
                            />
                            <Houses box={box} active={isActive} />
                        </g>
                    </m.g>
                );
            })}

            {/* pepohonan */}
            <g>
                {TREES.map((t, i) => (
                    <g key={i}>
                        <circle cx={t.x + 2} cy={t.y + 3} r={t.r} fill="#132f24" opacity=".12" />
                        <circle cx={t.x} cy={t.y} r={t.r} fill={TREE_TONES[t.tone]} />
                        <circle cx={t.x - t.r * 0.3} cy={t.y - t.r * 0.3} r={t.r * 0.38} fill="#fff" opacity=".14" />
                    </g>
                ))}
            </g>

            {/* mata angin */}
            <g transform="translate(74 676)" opacity=".75">
                <circle r="30" fill="#f8f7f3" stroke="#a9bf9b" />
                <path d="M0 -22 L7 4 L0 0 L-7 4 Z" fill="#1d4b37" />
                <path d="M0 22 L7 -4 L0 0 L-7 -4 Z" fill="#a9bf9b" />
                <text y="-34" textAnchor="middle" fontSize="13" fontWeight="700" fill="#45413a">
                    {tr('U')}
                </text>
            </g>
        </svg>
    );
}

/* ------------------------------------------------------------------ */
/* Kartu detail                                                         */
/* ------------------------------------------------------------------ */
function Detail({ spot, site }: { spot: Spot; site: Site }) {
    if (spot.kind === 'unit') {
        const { service } = spot;
        const spek = parseSpek(service);
        const facts = [
            spek.lt !== null && [tr('Luas tanah'), tr('{0} m²', spek.lt.toLocaleString(LOKAL))],
            spek.lb !== null && [tr('Luas bangunan'), tr('{0} m²', spek.lb.toLocaleString(LOKAL))],
            (spek.kt !== null || spek.km !== null) && [tr('Kamar'), [spek.kt !== null && tr('{0} KT', spek.kt), spek.km !== null && tr('{0} KM', spek.km)].filter(Boolean).join(' · ')],
        ].filter(Boolean) as [string, string][];

        return (
            <div>
                <div className="gable-soft relative aspect-[16/10] overflow-hidden rounded-b-2xl bg-pine-800">
                    <Img image={service.image} sizes="(min-width: 1024px) 26vw, 92vw" />
                    <span className="absolute bottom-3 left-3 grid size-9 place-items-center rounded-xl bg-sun-400 text-sm font-bold text-night-950">{spot.letter}</span>
                    {service.featured && (
                        <span className="absolute right-3 bottom-3 rounded-lg bg-night-950/80 px-2.5 py-1 text-[0.7rem] font-bold tracking-wide text-sun-300 uppercase backdrop-blur">
                            {tr('Paling diminati')}
                        </span>
                    )}
                </div>
                <p className="mt-5 text-[0.72rem] font-semibold tracking-[0.16em] text-sun-300 uppercase">{tr('Tipe unit')}</p>
                <h3 className="mt-1.5 text-2xl font-bold tracking-[-0.03em] text-stone-50">{service.title}</h3>
                {service.summary && <p className="mt-2 line-clamp-3 text-[0.94rem] leading-relaxed text-stone-300">{service.summary}</p>}
                {facts.length > 0 && (
                    <dl className="mt-5 grid grid-cols-3 divide-x divide-stone-50/10 rounded-xl bg-stone-50/[0.06] py-3 ring-1 ring-stone-50/10">
                        {facts.map(([label, value]) => (
                            <div key={label} className="px-3 text-center">
                                <dt className="text-[0.68rem] text-stone-400">{label}</dt>
                                <dd className="mt-0.5 text-sm font-bold text-stone-50 tabular-nums">{value}</dd>
                            </div>
                        ))}
                    </dl>
                )}
                <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-stone-50/10 pt-5">
                    <div>
                        <p className="text-[0.7rem] font-semibold tracking-[0.14em] text-stone-400 uppercase">{service.priceFrom ? tr('Harga mulai') : tr('Harga')}</p>
                        <p className="mt-1 text-[1.6rem] leading-none font-bold tracking-[-0.04em] text-stone-50">{service.priceFrom ? formatHarga(service.priceFrom) : tr('Hubungi kami')}</p>
                    </div>
                    <UnitActions service={service} site={site} tone="light" />
                </div>
            </div>
        );
    }

    const { item, Icon } = spot;
    return (
        <div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-pine-800">
                <Img image={item.image} sizes="(min-width: 1024px) 26vw, 92vw" />
                <span className="absolute bottom-3 left-3 grid size-9 place-items-center rounded-full bg-stone-50 text-pine-700">
                    <Icon className="size-4" aria-hidden />
                </span>
            </div>
            <p className="mt-5 text-[0.72rem] font-semibold tracking-[0.16em] text-sun-300 uppercase">{item.category}</p>
            <h3 className="mt-1.5 text-2xl font-bold tracking-[-0.03em] text-stone-50">{item.title}</h3>
            {(item.location || item.year) && <p className="mt-1.5 text-sm text-stone-400">{[item.location, item.year].filter(Boolean).join(' · ')}</p>}
            {item.description && <p className="mt-3 text-[0.94rem] leading-relaxed text-stone-300">{item.description}</p>}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Section                                                              */
/* ------------------------------------------------------------------ */
export function SitePlan({ services, portfolio, site }: { services: Service[]; portfolio: PortfolioItem[]; site: Site }) {
    const spots = useMemo<Spot[]>(() => {
        const units: Spot[] = services.slice(0, CLUSTER_SLOTS.length).map((service, i) => {
            const box = CLUSTER_SLOTS[i];
            return {
                key: `u-${service.id}`,
                kind: 'unit',
                x: box.x + box.w / 2,
                y: box.y + box.h / 2,
                label: namaPendek(service.title),
                service,
                box,
                letter: String.fromCharCode(65 + i),
            };
        });
        const facilities: Spot[] = fasilitasDariGaleri(portfolio)
            .slice(0, FACILITY_SLOTS.length)
            .map((item, i) => ({ key: `f-${item.id}`, kind: 'fasilitas', ...FACILITY_SLOTS[i], label: item.title, item, Icon: facilityIcon(item.title) }));
        return [...units, ...facilities];
    }, [services, portfolio]);

    const initial = spots.find((s) => s.kind === 'unit' && s.service.featured)?.key ?? spots[0]?.key ?? '';
    const [active, setActive] = useState(initial);
    const [hover, setHover] = useState<string | null>(null);
    const pinRefs = useRef<Record<string, HTMLButtonElement | null>>({});
    const scroller = useRef<HTMLDivElement>(null);
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInView = useInView(mapRef, { once: true, amount: 0.35 });

    // HP: peta digeser horizontal; titik yang dipilih digeser ke tengah layar.
    const firstPan = useRef(true);
    useEffect(() => {
        const el = scroller.current;
        const spot = spots.find((s) => s.key === active);
        if (!el || !spot || el.scrollWidth <= el.clientWidth) return;
        const left = (spot.x / W) * el.scrollWidth - el.clientWidth / 2;
        const smooth = !firstPan.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        el.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' });
        firstPan.current = false;
    }, [active, spots]);

    if (spots.length === 0) return null;
    const index = Math.max(0, spots.findIndex((s) => s.key === active));
    const current = spots[index];

    const go = (delta: number, focus = false) => {
        const next = spots[(index + delta + spots.length) % spots.length];
        setActive(next.key);
        if (focus) pinRefs.current[next.key]?.focus();
    };
    const onPinKey = (e: ReactKeyboardEvent) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            go(1, true);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            go(-1, true);
        }
    };

    const unitSpots = spots.filter((s) => s.kind === 'unit');
    const facilitySpots = spots.filter((s) => s.kind === 'fasilitas');

    return (
        <section id={bagian('peta-kawasan')} aria-labelledby="peta-title" className="section-y siteplan-light relative overflow-hidden bg-night-950 text-stone-50">
            <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-[32rem] w-[60rem] -translate-x-1/2 rounded-full bg-pine-700/30 blur-[120px]" />
            <div className="container-x relative">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
                    <div className="lg:col-span-7">
                        <SectionLabel index="02" tone="light">
                            {tr('Peta kawasan')}
                        </SectionLabel>
                        <WordReveal id="peta-title" text={tr('Kenali setiap sudut kawasan dari satu peta.')} highlight={tr('sudut')} highlightClassName="text-sun-300" className="mt-6 font-display text-display-md text-stone-50" />
                    </div>
                    <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.1}>
                        <p className="text-stone-300">
                            {tr('Klik blok tipe unit atau titik fasilitas untuk melihat foto, spesifikasi, dan harganya. Peta ini ilustrasi; posisi kavling pasti ditunjukkan di siteplan resmi saat survei.')}
                        </p>
                    </Reveal>
                </div>

                <div className="mt-12 grid gap-5 lg:mt-16 lg:grid-cols-12 lg:items-start">
                    {/* Peta */}
                    <Reveal className="relative min-w-0 lg:col-span-8">
                        <div ref={scroller} className="scrollbar-none -mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
                            <div
                                ref={mapRef}
                                role="group"
                                aria-label={tr('Peta kawasan interaktif. Gunakan tombol panah untuk berpindah titik.')}
                                className="relative aspect-[1200/760] min-w-[42rem] overflow-hidden rounded-[1.75rem] shadow-[0_40px_90px_-40px_rgb(0_0_0/0.8)] ring-1 ring-stone-50/10 sm:min-w-0"
                            >
                                <MapArt spots={spots} active={active} hover={hover} show={mapInView} />

                                {spots.map((spot) => {
                                    const isActive = spot.key === active;
                                    const style = { left: `${(spot.x / W) * 100}%`, top: `${(spot.y / H) * 100}%` };
                                    return (
                                        <button
                                            key={spot.key}
                                            ref={(el) => {
                                                pinRefs.current[spot.key] = el;
                                            }}
                                            type="button"
                                            aria-pressed={isActive}
                                            aria-controls="peta-detail"
                                            aria-label={spot.kind === 'unit' ? tr('Blok {0}: {1}', spot.letter, spot.service.title) : tr('Fasilitas: {0}', spot.label)}
                                            onClick={() => setActive(spot.key)}
                                            onKeyDown={onPinKey}
                                            onPointerEnter={() => setHover(spot.key)}
                                            onPointerLeave={() => setHover(null)}
                                            style={style}
                                            className={cn(
                                                'group absolute z-[2] -translate-x-1/2 -translate-y-1/2 rounded-full transition-[transform,box-shadow,background-color,color] duration-300 ease-soft focus-visible:outline-offset-4 focus-visible:outline-sun-300',
                                                isActive ? 'z-[3] scale-110' : 'hover:scale-105',
                                            )}
                                        >
                                            {spot.kind === 'unit' ? (
                                                <span
                                                    className={cn(
                                                        'flex items-center gap-2 rounded-full py-1 pr-3.5 pl-1 text-[0.8rem] font-bold whitespace-nowrap shadow-[0_10px_24px_-10px_rgb(10_21_16/0.7)] ring-1',
                                                        isActive ? 'bg-night-950 text-stone-50 ring-sun-300' : 'bg-stone-50 text-night-900 ring-stone-300',
                                                    )}
                                                >
                                                    <span className={cn('grid size-7 place-items-center rounded-full text-[0.75rem]', isActive ? 'bg-sun-400 text-night-950' : 'bg-pine-600 text-stone-50')}>
                                                        {spot.letter}
                                                    </span>
                                                    {spot.label}
                                                </span>
                                            ) : (
                                                <span
                                                    className={cn(
                                                        'relative grid size-10 place-items-center rounded-full shadow-[0_10px_24px_-10px_rgb(10_21_16/0.7)] ring-2',
                                                        isActive ? 'bg-sun-400 text-night-950 ring-stone-50' : 'bg-night-900 text-sun-300 ring-stone-50/80',
                                                    )}
                                                >
                                                    {isActive && <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-sun-300/50" />}
                                                    <spot.Icon className="relative size-[1.05rem]" aria-hidden />
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                        <p className="mt-3 flex items-center gap-2 text-xs text-stone-400 sm:hidden">
                            <Hand className="size-3.5" aria-hidden />{' '}{tr('Geser peta ke kiri atau kanan')}
                        </p>

                        {/* Legenda = pilihan cepat */}
                        <div className="mt-5 flex flex-wrap gap-x-8 gap-y-4">
                            {[
                                [tr('Tipe unit'), unitSpots],
                                [tr('Fasilitas'), facilitySpots],
                            ].map(([title, list]) =>
                                (list as Spot[]).length ? (
                                    <div key={title as string} className="min-w-0 max-w-full">
                                        <p className="text-[0.7rem] font-semibold tracking-[0.16em] text-stone-400 uppercase">{title as string}</p>
                                        <ul className="mt-2 flex flex-wrap gap-1.5">
                                            {(list as Spot[]).map((spot) => (
                                                <li key={spot.key}>
                                                    <button
                                                        type="button"
                                                        onClick={() => setActive(spot.key)}
                                                        onPointerEnter={() => setHover(spot.key)}
                                                        onPointerLeave={() => setHover(null)}
                                                        aria-pressed={spot.key === active}
                                                        aria-controls="peta-detail"
                                                        className={cn(
                                                            'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[0.8rem] font-semibold ring-1 transition-colors duration-300',
                                                            spot.key === active ? 'bg-sun-400 text-night-950 ring-sun-400' : 'text-stone-200 ring-stone-50/15 hover:bg-stone-50/10',
                                                        )}
                                                    >
                                                        {spot.kind === 'unit' ? <span className="text-[0.7rem] opacity-70">{spot.letter}</span> : <spot.Icon className="size-3.5" aria-hidden />}
                                                        {spot.label}
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ) : null,
                            )}
                        </div>
                    </Reveal>

                    {/* Detail */}
                    <Reveal delay={0.12} className="min-w-0 lg:sticky lg:top-28 lg:col-span-4">
                        <div className="rounded-[1.75rem] bg-night-800 p-5 ring-1 ring-stone-50/10 sm:p-6">
                            <div className="mb-4 flex items-center justify-between">
                                <p className="flex items-center gap-2 text-sm font-semibold text-stone-300">
                                    {current.kind === 'unit' ? <House className="size-4 text-sun-300" aria-hidden /> : <Trees className="size-4 text-sun-300" aria-hidden />}
                                    <span className="tabular-nums">
                                        {String(index + 1).padStart(2, '0')} <span className="text-stone-500">/ {String(spots.length).padStart(2, '0')}</span>
                                    </span>
                                </p>
                                <div className="flex gap-1.5">
                                    <button type="button" onClick={() => go(-1)} aria-label={tr('Titik sebelumnya')} className="grid size-9 place-items-center rounded-xl text-stone-200 ring-1 ring-stone-50/15 transition-colors hover:bg-stone-50/10">
                                        <ChevronLeft className="size-4" aria-hidden />
                                    </button>
                                    <button type="button" onClick={() => go(1)} aria-label={tr('Titik berikutnya')} className="grid size-9 place-items-center rounded-xl text-stone-200 ring-1 ring-stone-50/15 transition-colors hover:bg-stone-50/10">
                                        <ChevronRight className="size-4" aria-hidden />
                                    </button>
                                </div>
                            </div>
                            <div id="peta-detail" aria-live="polite" className="relative">
                                <AnimatePresence mode="wait" initial={false}>
                                    <m.div
                                        key={current.key}
                                        initial={{ opacity: 0, y: 14 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.35, ease: EASE }}
                                    >
                                        <Detail spot={current} site={site} />
                                    </m.div>
                                </AnimatePresence>
                            </div>
                        </div>
                    </Reveal>
                </div>
            </div>
        </section>
    );
}
