import { m, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import type { MotionValue } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { useRef } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { trackWhatsapp } from '@/lib/analytics';
import { bagian, LOKAL, tr } from '@/lib/i18n';
import { formatUang, whatsappUrl } from '@/lib/utils';
import type { Hero as HeroData, Service, Site } from '@/types';
import { Aurora, Img, Magnetic, SeruniMark, Stars, WordReveal } from './primitives';

/** Kedalaman parallax kursor: makin besar, makin jauh bergeser. */
function useDepth(px: MotionValue<number>, py: MotionValue<number>, depth: number) {
    return { x: useTransform(px, (v) => v * depth), y: useTransform(py, (v) => v * depth) };
}

export function Hero({ hero, site, services = [] }: { hero: HeroData; site: Site; services?: Service[] }) {
    const ref = useRef<HTMLElement>(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
    const yMain = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '10%']);
    const yRings = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-8%']);
    const ySmall = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-30%']);

    // Parallax kursor (desktop saja): lapisan visual bergeser dengan kedalaman berbeda.
    const spring = { stiffness: 60, damping: 18, mass: 0.6 };
    const px = useSpring(useMotionValue(0), spring);
    const py = useSpring(useMotionValue(0), spring);
    const layerBack = useDepth(px, py, -10);
    const layerMain = useDepth(px, py, 8);
    const layerFront = useDepth(px, py, 22);
    const layerCard = useDepth(px, py, 30);
    const onPointerMove = (e: ReactPointerEvent<HTMLElement>) => {
        if (reduce || e.pointerType !== 'mouse') return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width - 0.5);
        py.set((e.clientY - r.top) / r.height - 0.5);
    };

    const wa = whatsappUrl(site.whatsappNumber, site.whatsappMessage);
    const primaryUrl = hero.primaryCta.url || `#${bagian('reservasi')}`;
    const primaryIsWa = !!wa && primaryUrl === wa;

    // Perawatan termurah, untuk kartu "mulai Rp…".
    const cheapest = services.filter((s) => s.priceFrom).sort((a, b) => (a.priceFrom ?? 0) - (b.priceFrom ?? 0))[0];

    return (
        <section
            ref={ref}
            id={bagian('beranda')}
            aria-labelledby="hero-title"
            onPointerMove={onPointerMove}
            onPointerLeave={() => {
                px.set(0);
                py.set(0);
            }}
            className="grain relative overflow-hidden bg-stone-50 pt-24 sm:pt-28 lg:pt-32"
        >
            <Aurora />

            <div className="container-x relative z-[2] grid items-center gap-y-14 pb-14 lg:grid-cols-12 lg:gap-x-10 lg:pb-20">
                <div className="lg:col-span-7 lg:pb-6">
                    {hero.eyebrow && (
                        <p className="glass intro-fade-left mb-7 inline-flex items-center gap-2.5 rounded-full py-1.5 pr-4 pl-2 text-[0.75rem] font-semibold tracking-[0.14em] text-rose-700 uppercase">
                            <span className="grid size-6 place-items-center rounded-full bg-rose-50">
                                <SeruniMark className="size-4 text-rose-500" />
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
                        highlightClassName="text-sheen pr-[0.08em] -mr-[0.08em] pb-[0.2em] -mb-[0.2em]"
                        className="font-display text-display-xl text-stone-900"
                    />

                    {hero.subtitle && (
                        // Tanpa fade: paragraf ini elemen LCP di mobile.
                        <p className="intro-settle mt-8 max-w-xl text-lead text-pretty text-stone-600">{hero.subtitle}</p>
                    )}

                    <div className="intro-fade-up mt-10 flex flex-wrap items-center gap-x-8 gap-y-5" style={{ animationDelay: '0.7s' }}>
                        <Magnetic>
                            <a
                                href={primaryUrl}
                                {...(primaryIsWa ? { target: '_blank', rel: 'noopener', onClick: () => trackWhatsapp('hero') } : {})}
                                className="btn-sheen group inline-flex items-center gap-3 rounded-full bg-gradient-to-br from-rose-500 to-rose-600 py-3 pr-3 pl-7 text-base font-semibold text-stone-50 shadow-[0_22px_44px_-18px_rgb(179_74_97/0.9),inset_0_1px_0_rgb(255_255_255/0.25)] transition-shadow duration-500 hover:shadow-[0_26px_56px_-16px_rgb(179_74_97/1),inset_0_1px_0_rgb(255_255_255/0.25)]"
                            >
                                {hero.primaryCta.label || tr('Reservasi Sekarang')}
                                <span className="grid size-9 place-items-center rounded-full bg-stone-50 text-rose-600 transition-transform duration-500 ease-soft group-hover:rotate-45">
                                    <ArrowUpRight className="size-4" aria-hidden />
                                </span>
                            </a>
                        </Magnetic>
                        {hero.secondaryCta.label && (
                            <a
                                href={hero.secondaryCta.url || `#${bagian('perawatan')}`}
                                className="group inline-flex items-center gap-2 border-b border-stone-400 pb-1 text-base font-medium text-stone-800 transition-colors hover:border-rose-500 hover:text-rose-600"
                            >
                                {hero.secondaryCta.label}
                                <ArrowDownRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" aria-hidden />
                            </a>
                        )}
                    </div>

                    {(hero.trust.value || site.rating) && (
                        <div className="intro-fade mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-rose-200/70 pt-6" style={{ animationDelay: '0.9s' }}>
                            <div className="flex items-center gap-4">
                                <Stars value={site.rating?.value ?? 5} />
                                <p className="text-sm text-stone-600">
                                    <strong className="font-display text-xl font-medium text-stone-900">{hero.trust.value}</strong>{' '}
                                    {hero.trust.label}
                                </p>
                            </div>
                            <p className="flex items-center gap-2 text-sm text-stone-600">
                                <ShieldCheck className="size-4 text-rose-500" strokeWidth={1.6} aria-hidden />
                                {tr('Ditangani dokter bersertifikat')}
                            </p>
                        </div>
                    )}
                </div>

                {/* Visual: bentuk organik berlapis + riak + kartu kaca yang mengapung */}
                <div className="relative order-first mx-auto w-full max-w-[20rem] sm:max-w-sm lg:order-none lg:col-span-5 lg:max-w-[27rem]">
                    {/* Riak yang berdenyut dari tengah (tetes serum) */}
                    <m.div aria-hidden style={{ y: yRings }} className="absolute inset-[-30%]">
                        <m.div style={layerBack} className="absolute inset-0 [mask-image:radial-gradient(circle,black_30%,transparent_70%)]">
                            <div className="ripple absolute inset-0 rounded-full text-gold-500/70" />
                            {[0, 2, 4].map((d) => (
                                <span key={d} className="ripple-breathe absolute inset-[22%] rounded-full border border-rose-300/60" style={{ animationDelay: `${d}s` }} />
                            ))}
                        </m.div>
                    </m.div>

                    {/* Gumpalan warna di belakang foto */}
                    <m.div aria-hidden style={layerBack} className="absolute inset-0">
                        <div className="blob absolute -top-[6%] -right-[10%] h-[70%] w-[72%] bg-gradient-to-br from-rose-200 to-rose-100/40 opacity-80" style={{ animationDuration: '14s' }} />
                        <div className="blob absolute -bottom-[8%] -left-[8%] h-[46%] w-[52%] bg-gradient-to-tr from-gold-200/80 to-transparent" style={{ animationDuration: '20s', animationDelay: '-6s' }} />
                    </m.div>

                    <m.div style={layerMain} className="relative">
                        <div className="blob relative aspect-[5/6] overflow-hidden bg-rose-100 shadow-[0_50px_90px_-50px_rgb(70_27_39/0.6)] sm:aspect-[4/5]">
                            <div className="intro-bloom absolute inset-0" style={{ animationDelay: '0.15s' }}>
                                <m.div style={{ y: yMain }} className="absolute -inset-y-[8%] inset-x-0">
                                    <Img image={hero.image} priority sizes="(min-width: 1024px) 30vw, 80vw" />
                                </m.div>
                                {/* kilau lembut di permukaan foto */}
                                <div aria-hidden className="absolute inset-0 bg-[radial-gradient(120%_80%_at_20%_10%,rgb(255_255_255/0.35),transparent_55%)]" />
                            </div>
                        </div>
                    </m.div>

                    {hero.imageSecondary && (
                        <m.div style={{ y: ySmall }} className="absolute -bottom-6 -left-6 w-[40%] sm:-left-16 sm:w-[42%]">
                            <m.div style={layerFront}>
                                <div className="intro-pop" style={{ animationDelay: '0.75s' }}>
                                    <div className="float-soft rounded-full bg-stone-50/50 p-1.5 shadow-[0_30px_60px_-30px_rgb(34_18_27/0.55)] ring-1 ring-white/70 backdrop-blur-md" style={{ animationDuration: '8s' }}>
                                        <div className="aspect-square overflow-hidden rounded-full bg-rose-100">
                                            <Img image={hero.imageSecondary} sizes="(min-width: 1024px) 12vw, 34vw" alt="" />
                                        </div>
                                    </div>
                                </div>
                            </m.div>
                        </m.div>
                    )}

                    {/* Kartu harga kaca: langsung menjawab "mulai berapa?" */}
                    <m.div style={layerCard} className="absolute top-6 -right-4 sm:-right-14">
                        <div className="intro-fade-up" style={{ animationDelay: '1s' }}>
                            <div className="glass float-soft max-w-[10.5rem] rounded-[1.5rem] p-3.5 sm:max-w-[14rem] sm:rounded-[1.75rem] sm:p-5" style={{ animationDelay: '-2s' }}>
                                <p className="text-[0.66rem] font-semibold tracking-[0.16em] text-rose-700 uppercase">{cheapest ? tr('Perawatan mulai') : tr('Berdiri sejak')}</p>
                                <p className="mt-1.5 font-display text-xl leading-none font-medium text-stone-900 sm:text-2xl">
                                    {cheapest ? formatUang(cheapest.priceFrom!) : (site.about.foundedYear ?? '')}
                                </p>
                                <span aria-hidden className="mt-3 block h-px w-10 bg-gradient-to-r from-gold-400 to-transparent" />
                                <p className="mt-2.5 text-xs leading-relaxed text-stone-600">
                                    {cheapest ? [cheapest.title, cheapest.priceUnit?.replace(/^\/\s*/, tr('per '))].filter(Boolean).join(' · ') : site.businessType}
                                </p>
                            </div>
                        </div>
                    </m.div>

                    {/* Chip kaca kecil: rating */}
                    {site.rating && (
                        <m.div style={layerFront} className="absolute -right-2 bottom-[14%] hidden sm:block lg:-right-8">
                            <div className="intro-fade-up" style={{ animationDelay: '1.2s' }}>
                                <div className="glass float-soft flex items-center gap-3 rounded-full py-2 pr-4 pl-2" style={{ animationDelay: '-4.5s', animationDuration: '9s' }}>
                                    <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-rose-400 to-rose-600 text-stone-50">
                                        <SeruniMark className="size-5" />
                                    </span>
                                    <span className="leading-tight">
                                        <span className="block font-display text-lg text-stone-900">{site.rating.value.toLocaleString(LOKAL)}/5</span>
                                        {site.rating.count && <span className="block text-[0.7rem] text-stone-600">{site.rating.count}{' '}{tr('ulasan')}</span>}
                                    </span>
                                </div>
                            </div>
                        </m.div>
                    )}
                </div>
            </div>

            {/* Pita nama perawatan yang mengalir pelan (dari data perawatan) */}
            {services.length > 0 && (
                <div aria-hidden className="intro-fade relative z-[2] border-y border-rose-200/60 bg-white/30 py-4 backdrop-blur-sm [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]" style={{ animationDelay: '1.1s' }}>
                    <div className="flex w-max animate-[marquee-soft_48s_linear_infinite] items-center">
                        {[0, 1].map((dup) => (
                            <div key={dup} className="flex shrink-0 items-center">
                                {[...services, ...services].map((s, i) => (
                                    <span key={`${dup}-${i}`} className="flex items-center gap-8 pr-8 font-display text-xl text-stone-700 italic sm:text-2xl">
                                        {s.title}
                                        <SeruniMark className="size-4 text-rose-400" />
                                    </span>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
}
