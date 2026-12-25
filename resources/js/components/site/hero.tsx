import { m, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import type { MotionValue } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, MapPin, Trees } from 'lucide-react';
import { useRef } from 'react';
import { trackWhatsapp } from '@/lib/analytics';
import { bagian, LOKAL, tr } from '@/lib/i18n';
import { cheapestUnit, cicilanKpr, KPR_DEFAULT, roundCicilan } from '@/lib/kpr';
import { formatHarga, whatsappUrl } from '@/lib/utils';
import type { Hero as HeroData, Service, Site, Stat } from '@/types';
import { Img, Magnetic, RoofMark, Stars, WordReveal } from './primitives';

/** Pita tipe unit + harga yang bergerak pelan di kaki hero (dekoratif; detail ada di section Tipe Unit). */
function UnitTicker({ services }: { services: Service[] }) {
    const items = services.filter((s) => s.priceFrom);
    if (items.length < 2) return null;
    const repeat = Math.max(2, Math.ceil(8 / items.length));
    const row = Array.from({ length: repeat }, () => items).flat();
    const Row = () => (
        <ul className="flex shrink-0 items-center">
            {row.map((s, i) => (
                <li key={`${s.id}-${i}`} className="flex items-center gap-3 px-7 whitespace-nowrap">
                    <RoofMark className="h-3.5 w-4 text-pine-700" />
                    <span className="font-semibold text-night-950">{s.title}</span>
                    <span className="text-sun-700">{tr('mulai')}</span>
                    <span className="font-bold text-pine-700">{formatHarga(s.priceFrom ?? 0)}</span>
                </li>
            ))}
        </ul>
    );
    return (
        <div aria-hidden className="marquee-pause intro-fade relative mt-16 overflow-hidden bg-sun-300 py-3.5 text-sm lg:mt-20" style={{ animationDelay: '1.2s' }}>
            <div className="marquee-track flex w-max">
                <Row />
                <Row />
            </div>
            <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-sun-300 to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-sun-300 to-transparent" />
        </div>
    );
}

/** Geseran satu lapisan parallax kursor; k = kedalaman dalam piksel. */
function useDepth(px: MotionValue<number>, py: MotionValue<number>, k: number) {
    return { x: useTransform(px, (v) => v * k), y: useTransform(py, (v) => v * k) };
}

/** Siluet bukit berlapis di belakang hero (kedalaman, ikut parallax). */
function Hills() {
    return (
        <svg viewBox="0 0 1440 220" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
            <path d="M0 120 C180 70 320 60 470 96 C610 130 720 40 880 52 C1040 64 1160 120 1300 96 C1370 84 1410 78 1440 80 V220 H0 Z" fill="#d6e8dc" opacity=".55" />
            <path d="M0 170 C160 130 300 150 430 160 C590 172 700 120 860 128 C1010 136 1130 178 1290 160 C1360 152 1410 146 1440 148 V220 H0 Z" fill="#aed1bb" opacity=".45" />
        </svg>
    );
}

export function Hero({ hero, site, services, stats = [] }: { hero: HeroData; site: Site; services: Service[]; stats?: Stat[] }) {
    const ref = useRef<HTMLElement>(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
    const yMain = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '10%']);
    const ySmall = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-30%']);
    const yCard = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-16%']);
    const yHills = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '30%']);
    // "Golden hour": matahari turun & cahaya menghangat saat hero digulir.
    const sunY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '120%']);
    const warmth = useTransform(scrollYProgress, [0, 0.8], [0, reduce ? 0 : 1]);

    // Parallax kursor (desktop): tiap lapisan bergeser beda kedalaman.
    const px = useSpring(useMotionValue(0), { stiffness: 60, damping: 18, mass: 0.6 });
    const py = useSpring(useMotionValue(0), { stiffness: 60, damping: 18, mass: 0.6 });
    const dFrame = useDepth(px, py, -10);
    const dPhoto = useDepth(px, py, 22);
    const dCard = useDepth(px, py, -18);
    const dSun = useDepth(px, py, 30);
    const dChip = useDepth(px, py, 14);
    const stat = stats[0];

    const wa = whatsappUrl(site.whatsappNumber, site.whatsappMessage);
    const primaryUrl = hero.primaryCta.url || wa || `#${bagian('kontak')}`;
    const primaryIsWa = !hero.primaryCta.url && !!wa;

    const unit = cheapestUnit(services);
    const price = unit?.priceFrom ?? null;
    const monthly = price ? cicilanKpr(price * (1 - KPR_DEFAULT.dp / 100), KPR_DEFAULT.bunga, KPR_DEFAULT.tenor) : null;

    return (
        <section
            ref={ref}
            id={bagian('beranda')}
            aria-labelledby="hero-title"
            className="relative overflow-hidden bg-stone-50 pt-24 sm:pt-28 lg:pt-32"
            onPointerMove={(e) => {
                if (reduce || e.pointerType !== 'mouse') return;
                const r = e.currentTarget.getBoundingClientRect();
                px.set((e.clientX - r.left) / r.width - 0.5);
                py.set((e.clientY - r.top) / r.height - 0.5);
            }}
            onPointerLeave={() => {
                px.set(0);
                py.set(0);
            }}
        >
            {/* cahaya sore yang menghangat */}
            <m.div aria-hidden style={{ opacity: warmth }} className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_78%_30%,rgb(245_199_106/0.28),transparent_70%)]" />
            <m.div aria-hidden style={{ y: yHills }} className="pointer-events-none absolute inset-x-0 bottom-14 h-48 lg:h-60">
                <Hills />
            </m.div>
            {/* grid siteplan samar di belakang */}
            <div aria-hidden className="siteplan pointer-events-none absolute inset-0 [mask-image:radial-gradient(70%_60%_at_75%_40%,black,transparent)]" />

            <div className="container-x relative grid items-center gap-y-12 lg:grid-cols-12 lg:gap-x-12">
                <div className="lg:col-span-6 lg:pb-4">
                    {hero.eyebrow && (
                        <p className="intro-fade-left mb-7 inline-flex items-center gap-2 rounded-full bg-pine-50 py-1.5 pr-4 pl-1.5 text-[0.8rem] font-semibold text-pine-700 ring-1 ring-pine-100">
                            <span className="grid size-6 place-items-center rounded-full bg-pine-600 text-stone-50">
                                <MapPin className="size-3.5" aria-hidden />
                            </span>
                            {hero.eyebrow}
                        </p>
                    )}

                    <WordReveal
                        as="h1"
                        id="hero-title"
                        immediate
                        delay={0.1}
                        text={hero.title}
                        highlight={hero.highlight}
                        highlightClassName="text-pine-600"
                        className="font-display text-display-xl text-stone-900"
                    />

                    {hero.subtitle && (
                        // Tanpa fade: paragraf ini elemen LCP di mobile,
                        // jadi langsung terlihat lalu "mengendap" pelan.
                        <p className="intro-settle mt-7 max-w-xl text-lead text-pretty text-stone-600">{hero.subtitle}</p>
                    )}

                    <div className="intro-fade-up mt-10 flex flex-wrap items-center gap-x-7 gap-y-5" style={{ animationDelay: '0.7s' }}>
                        <Magnetic>
                            <a
                                href={primaryUrl}
                                {...(primaryIsWa ? { target: '_blank', rel: 'noopener', onClick: () => trackWhatsapp('hero') } : {})}
                                className="group inline-flex items-center gap-3 rounded-2xl bg-pine-600 py-3 pr-3 pl-6 text-base font-semibold text-stone-50 shadow-[0_18px_40px_-18px_rgb(19_47_36/0.85)] transition-colors duration-300 hover:bg-pine-700"
                            >
                                {hero.primaryCta.label || tr('Jadwalkan Survei')}
                                <span className="grid size-9 place-items-center rounded-xl bg-sun-400 text-night-950 transition-transform duration-500 ease-soft group-hover:rotate-45">
                                    <ArrowUpRight className="size-4" aria-hidden />
                                </span>
                            </a>
                        </Magnetic>
                        {hero.secondaryCta.label && (
                            <a
                                href={hero.secondaryCta.url || `#${bagian('tipe-unit')}`}
                                className="group inline-flex items-center gap-2 border-b-2 border-stone-300 pb-1 text-base font-semibold text-stone-800 transition-colors hover:border-pine-500 hover:text-pine-700"
                            >
                                {hero.secondaryCta.label}
                                <ArrowDownRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" aria-hidden />
                            </a>
                        )}
                    </div>

                    {(hero.trust.value || site.rating) && (
                        <div className="intro-fade mt-12 flex items-center gap-4 border-t border-stone-200 pt-6" style={{ animationDelay: '0.9s' }}>
                            <Stars value={site.rating?.value ?? 5} />
                            <p className="text-sm text-stone-600">
                                <strong className="text-lg font-bold text-stone-900">{hero.trust.value}</strong> {hero.trust.label}
                            </p>
                        </div>
                    )}
                </div>

                {/* Visual: bingkai atap pelana + foto detail + kartu harga */}
                <div className="relative order-first mx-auto w-full max-w-md sm:max-w-lg lg:order-none lg:col-span-6 lg:max-w-none">
                    {/* matahari di balik atap: turun pelan saat digulir */}
                    <m.div aria-hidden style={{ y: sunY }} className="pointer-events-none absolute -top-10 right-[6%] z-0">
                        <m.div style={dSun} className="intro-fade size-40 rounded-full bg-[radial-gradient(circle,var(--color-sun-300)_0_38%,rgb(245_199_106/0.35)_40%,transparent_70%)] lg:size-56" />
                    </m.div>
                    <m.div style={dFrame} className="relative mx-auto w-[88%] lg:mr-0 lg:ml-auto">
                        {/* garis atap kedua sebagai bayangan */}
                        <svg aria-hidden viewBox="0 0 100 20" preserveAspectRatio="none" className="intro-fade absolute -top-5 -right-4 -left-4 h-[calc(16%+1.25rem)] w-[calc(100%+2rem)] text-sun-400 sm:-top-7" style={{ animationDelay: '1s' }}>
                            <path d="M0 20 50 1 100 20" fill="none" stroke="currentColor" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
                        </svg>
                        <div className="intro-gable relative aspect-[5/6] overflow-hidden bg-pine-100" style={{ animationDelay: '0.2s' }}>
                            <m.div style={{ y: yMain }} className="absolute -inset-y-[8%] inset-x-0">
                                <Img image={hero.image} priority sizes="(min-width: 1024px) 44vw, 80vw" />
                            </m.div>
                        </div>
                    </m.div>

                    {/* chip angka kawasan (dari data "Kawasan dalam angka") */}
                    {stat && (
                        <m.div style={dChip} className="absolute right-0 bottom-[3%] z-[2] sm:top-[9%] sm:right-auto sm:bottom-auto sm:-left-6 lg:top-[14%] lg:-left-8">
                            <p
                                className="intro-pop float-slow flex items-center gap-3 rounded-2xl bg-stone-50/90 py-2.5 pr-4 pl-2.5 shadow-[0_20px_40px_-22px_rgb(25_24_21/0.55)] ring-1 ring-stone-200 backdrop-blur-md"
                                style={{ animationDelay: '0.9s' }}
                            >
                                <span className="grid size-10 place-items-center rounded-xl bg-pine-600 text-stone-50">
                                    <Trees className="size-5" aria-hidden />
                                </span>
                                <span className="leading-tight">
                                    <span className="block text-lg font-bold tracking-[-0.03em] text-stone-900 tabular-nums">
                                        {stat.prefix}
                                        {stat.value.toLocaleString(LOKAL, { minimumFractionDigits: stat.decimals, maximumFractionDigits: stat.decimals })}
                                        <span className="text-pine-600">{stat.suffix}</span>
                                    </span>
                                    <span className="block text-xs text-stone-600">{stat.label}</span>
                                </span>
                            </p>
                        </m.div>
                    )}

                    {hero.imageSecondary && (
                        <m.div style={{ y: ySmall }} className="absolute bottom-10 -left-1 w-[34%] sm:-left-4 lg:-left-2">
                            <m.div style={dPhoto}>
                            <div
                                className="intro-pop aspect-square overflow-hidden rounded-2xl border-[6px] border-stone-50 bg-stone-200 shadow-[0_30px_60px_-30px_rgb(25_24_21/0.5)]"
                                style={{ animationDelay: '0.75s' }}
                            >
                                <Img image={hero.imageSecondary} sizes="(min-width: 1024px) 15vw, 34vw" alt="" />
                            </div>
                            </m.div>
                        </m.div>
                    )}

                    {/* Kartu harga: label harga di brosur, dihitung dari tipe unit termurah */}
                    {price && (
                        <m.div style={{ y: yCard }} className="absolute top-[22%] -right-1 sm:-right-4">
                            <m.div style={dCard}>
                            <a
                                href={`#${bagian('simulasi')}`}
                                className="intro-fade-up group block w-[13.5rem] rounded-2xl bg-night-900 p-5 text-stone-50 shadow-[0_30px_60px_-24px_rgb(10_21_16/0.7)] transition-transform duration-500 ease-soft hover:-translate-y-1 sm:w-60"
                                style={{ animationDelay: '1s' }}
                            >
                                <p className="flex items-center gap-2 text-[0.7rem] font-semibold tracking-[0.16em] text-sun-300 uppercase">
                                    <RoofMark className="h-3.5 w-4" />{' '}{tr('Mulai dari')}
                                </p>
                                <p className="mt-2 text-[2rem] leading-none font-bold tracking-[-0.04em]">{formatHarga(price)}</p>
                                {unit && <p className="mt-1 text-xs text-stone-400">{unit.title}</p>}
                                {monthly && (
                                    <p className="mt-4 flex items-center justify-between gap-3 border-t border-stone-50/10 pt-3 text-sm text-stone-200">
                                        <span>
                                            {tr('Cicilan ±')}<strong className="font-semibold text-stone-50">{formatHarga(roundCicilan(monthly))}</strong>{tr('/bln')}
                                        </span>
                                        <ArrowUpRight className="size-4 shrink-0 text-sun-300 transition-transform duration-300 group-hover:rotate-45" aria-hidden />
                                    </p>
                                )}
                            </a>
                            </m.div>
                        </m.div>
                    )}

                    {site.serviceArea && (
                        <p
                            className="intro-fade absolute right-2 -bottom-4 hidden items-center gap-2 rounded-full bg-stone-50 px-4 py-2 text-xs font-semibold text-stone-700 shadow-[0_14px_30px_-18px_rgb(25_24_21/0.5)] ring-1 ring-stone-200 sm:inline-flex lg:right-6"
                            style={{ animationDelay: '1.1s' }}
                        >
                            <span className="size-2 rounded-full bg-pine-500" aria-hidden />
                            {site.serviceArea}
                        </p>
                    )}
                </div>
            </div>

            <UnitTicker services={services} />
        </section>
    );
}
