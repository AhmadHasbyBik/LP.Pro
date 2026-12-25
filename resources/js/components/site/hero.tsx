import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { useRef } from 'react';
import type { ReactNode } from 'react';
import { trackWhatsapp } from '@/lib/analytics';
import { bagian, LOKAL, tr } from '@/lib/i18n';
import { cn, whatsappUrl } from '@/lib/utils';
import type { Hero as HeroData, Site } from '@/types';
import {
    CropMarks,
    Dimension,
    Img,
    Magnetic,
    Stars,
    WordReveal,
} from './primitives';

/** Sel "kop gambar" (title block) seperti di pojok lembar gambar kerja. */
function TitleCell({
    label,
    children,
    className,
    delay,
}: {
    label: string;
    children: ReactNode;
    className?: string;
    delay: number;
}) {
    return (
        <div
            className={cn('intro-fade-up min-w-0 py-5 lg:py-6', className)}
            style={{ animationDelay: `${delay}s` }}
        >
            <dt className="text-[0.68rem] font-semibold tracking-[0.2em] text-stone-500 uppercase">
                {label}
            </dt>
            <dd className="mt-2 font-display text-[1.1rem] leading-snug text-stone-900 sm:text-[1.2rem]">
                {children}
            </dd>
        </div>
    );
}

export function Hero({ hero, site }: { hero: HeroData; site: Site }) {
    const ref = useRef<HTMLElement>(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ['start start', 'end start'],
    });
    const yMain = useTransform(
        scrollYProgress,
        [0, 1],
        ['0%', reduce ? '0%' : '14%'],
    );
    const yOutline = useTransform(
        scrollYProgress,
        [0, 1],
        ['0%', reduce ? '0%' : '-5%'],
    );
    const ySmall = useTransform(
        scrollYProgress,
        [0, 1],
        ['0%', reduce ? '0%' : '-45%'],
    );
    const yGrid = useTransform(
        scrollYProgress,
        [0, 1],
        ['0%', reduce ? '0%' : '18%'],
    );

    const wa = whatsappUrl(site.whatsappNumber, site.whatsappMessage);
    const primaryUrl = hero.primaryCta.url || wa || `#${bagian('kontak')}`;
    const primaryIsWa = !hero.primaryCta.url && !!wa;
    const area = site.serviceArea ?? site.city;

    return (
        <section
            ref={ref}
            id={bagian('beranda')}
            aria-labelledby="hero-title"
            className="grain relative overflow-hidden bg-stone-50 pt-24 pb-10 sm:pt-28 lg:pt-32 lg:pb-12"
        >
            {/* Kertas kalkir: grid garis rambut yang memudar ke tepi */}
            <m.div
                aria-hidden
                style={{ y: yGrid }}
                className="intro-fade pointer-events-none absolute inset-0 -bottom-1/4"
            >
                <div className="absolute inset-0 blueprint fade-edges" />
            </m.div>

            <div className="relative z-[2] container-x grid items-center gap-y-14 lg:grid-cols-12 lg:gap-x-10">
                <div className="lg:col-span-7 lg:pb-4">
                    {hero.eyebrow && (
                        <p className="intro-fade-left mb-7 flex items-center gap-3 text-[0.8rem] font-medium tracking-[0.18em] text-stone-600 uppercase">
                            <span
                                aria-hidden
                                className="relative h-px w-10 bg-brass-400"
                            >
                                <span className="absolute -top-1 right-0 h-[9px] w-px bg-brass-400" />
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
                        className="font-display text-display-xl text-stone-900"
                    />

                    {hero.subtitle && (
                        // Tanpa fade: paragraf ini elemen LCP di mobile,
                        // jadi langsung terlihat lalu "mengendap" pelan.
                        <p className="intro-settle mt-8 max-w-xl text-lead text-pretty text-stone-600">
                            {hero.subtitle}
                        </p>
                    )}

                    <div
                        className="intro-fade-up mt-10 flex flex-wrap items-center gap-x-8 gap-y-5"
                        style={{ animationDelay: '0.7s' }}
                    >
                        <Magnetic>
                            <a
                                href={primaryUrl}
                                {...(primaryIsWa
                                    ? {
                                          target: '_blank',
                                          rel: 'noopener',
                                          onClick: () => trackWhatsapp('hero'),
                                      }
                                    : {})}
                                className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-clay-500 py-3 pr-3 pl-7 text-base font-medium text-stone-50 shadow-[0_18px_40px_-18px_rgb(169_72_42/0.8)] transition-colors duration-300"
                            >
                                {/* sapuan grafit dari kiri saat hover */}
                                <span
                                    aria-hidden
                                    className="absolute inset-0 origin-left scale-x-0 bg-ink-900 transition-transform duration-500 ease-soft group-hover:scale-x-100"
                                />
                                <span className="relative">
                                    {hero.primaryCta.label ||
                                        tr('Konsultasi Gratis')}
                                </span>
                                <span className="relative grid size-9 place-items-center rounded-full bg-stone-50 text-clay-600 transition-transform duration-500 ease-soft group-hover:rotate-45">
                                    <ArrowUpRight
                                        className="size-4"
                                        aria-hidden
                                    />
                                </span>
                            </a>
                        </Magnetic>
                        {hero.secondaryCta.label && (
                            <a
                                href={hero.secondaryCta.url || `#${bagian('portofolio')}`}
                                className="group relative inline-flex items-center gap-2 pb-1 text-base font-medium text-stone-800 transition-colors hover:text-clay-600"
                            >
                                {hero.secondaryCta.label}
                                <ArrowDownRight
                                    className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                                    aria-hidden
                                />
                                <span
                                    aria-hidden
                                    className="absolute inset-x-0 bottom-0 h-px bg-stone-400"
                                />
                                <span
                                    aria-hidden
                                    className="absolute inset-x-0 bottom-0 h-px origin-right scale-x-0 bg-clay-500 transition-transform duration-500 ease-soft group-hover:origin-left group-hover:scale-x-100"
                                />
                            </a>
                        )}
                    </div>
                </div>

                {/* Gambar tampak: lengkung "lawang" + garis gambar, garis ukur, dan foto detail */}
                <div className="relative order-first mx-auto w-full max-w-md pb-14 sm:max-w-lg sm:pr-14 lg:order-none lg:col-span-5 lg:max-w-none lg:pr-16">
                    <div className="relative">
                        {/* Garis lengkung luar yang "digambar" (≥ sm, rasio sama 4:5) */}
                        <m.svg
                            aria-hidden
                            style={{ y: yOutline }}
                            viewBox="0 0 112 140"
                            fill="none"
                            className="absolute -top-[4.8%] -left-[6%] hidden w-[112%] overflow-visible text-brass-400 sm:block"
                        >
                            <path
                                pathLength={1}
                                className="intro-draw"
                                style={{ animationDelay: '0.35s' }}
                                d="M0 131V56a56 56 0 0 1 112 0v75"
                                stroke="currentColor"
                                strokeWidth="0.22"
                            />
                            <path
                                pathLength={1}
                                className="intro-draw"
                                style={{ animationDelay: '0.9s' }}
                                d="M-4 56h120"
                                stroke="currentColor"
                                strokeWidth="0.14"
                                strokeDasharray="3 1.2 0.6 1.2"
                                opacity="0.7"
                            />
                            <circle
                                cx="56"
                                cy="56"
                                r="1.1"
                                className="intro-fade"
                                style={{ animationDelay: '1.6s' }}
                                stroke="currentColor"
                                strokeWidth="0.18"
                            />
                        </m.svg>
                        <m.div
                            aria-hidden
                            style={{ y: yOutline }}
                            className="absolute -inset-x-3 -top-3 bottom-0 arch border border-b-0 border-brass-400/70 sm:hidden"
                        />

                        <div
                            className="intro-arch relative aspect-[6/5] overflow-hidden arch bg-stone-200 sm:aspect-[4/5]"
                            style={{ animationDelay: '0.2s' }}
                        >
                            <m.div
                                style={{ y: yMain }}
                                className="absolute inset-x-0 -inset-y-[10%]"
                            >
                                <Img
                                    image={hero.image}
                                    priority
                                    sizes="(min-width: 1024px) 38vw, 88vw"
                                />
                            </m.div>
                        </div>

                        {/* Garis tanah + arsir potongan */}
                        <div
                            aria-hidden
                            className="absolute -right-[12%] bottom-0 -left-[12%] translate-y-full"
                        >
                            <span
                                className="intro-stretch-x block h-px bg-stone-800/70"
                                style={{ animationDelay: '0.5s' }}
                            />
                            <span
                                className="intro-fade block h-2.5 bg-[repeating-linear-gradient(135deg,var(--color-stone-400)_0_1px,transparent_1px_7px)] opacity-60"
                                style={{ animationDelay: '1s' }}
                            />
                        </div>

                        {/* Garis ukur tinggi & lebar */}
                        <div className="absolute top-0 -right-11 bottom-0 hidden text-stone-500 sm:block lg:-right-12">
                            <Dimension
                                intro
                                axis="y"
                                label="3.000"
                                delay={1.05}
                            />
                        </div>
                        <div className="absolute inset-x-0 -bottom-11 text-stone-500">
                            <Dimension intro label="2.400" delay={1.15} />
                        </div>

                        {hero.imageSecondary && (
                            <m.div
                                style={{ y: ySmall }}
                                className="absolute top-[34%] -left-1 w-[30%] sm:-left-10 sm:w-[34%] lg:-left-20 lg:w-[36%]"
                            >
                                <div
                                    className="intro-pop relative text-clay-500"
                                    style={{ animationDelay: '0.85s' }}
                                >
                                    <CropMarks />
                                    <div className="aspect-[9/11] overflow-hidden border-[5px] border-stone-50 bg-stone-200 shadow-[0_30px_60px_-30px_rgb(28_26_23/0.5)]">
                                        <Img
                                            image={hero.imageSecondary}
                                            sizes="(min-width: 1024px) 14vw, 32vw"
                                            alt=""
                                        />
                                    </div>
                                    <p
                                        aria-hidden
                                        className="mt-3 hidden text-[0.65rem] font-semibold tracking-[0.2em] text-stone-500 uppercase sm:block"
                                    >
                                        <span className="text-clay-500">A</span>{' '}
                                        — Detail · 1:5
                                    </p>
                                </div>
                            </m.div>
                        )}
                    </div>
                </div>
            </div>

            {/* Kop gambar: ringkasan studio di dasar hero */}
            <div className="relative z-[2] container-x mt-14 lg:mt-16">
                <div className="relative">
                    <span
                        aria-hidden
                        className="intro-stretch-x absolute inset-x-0 top-0 h-px bg-stone-300"
                        style={{ animationDelay: '0.6s' }}
                    />
                    <span
                        aria-hidden
                        className="intro-stretch-x absolute inset-x-0 bottom-0 h-px bg-stone-300"
                        style={{ animationDelay: '0.75s' }}
                    />
                    <dl className="grid grid-cols-2 gap-x-6 lg:grid-cols-[1fr_1.15fr_0.8fr_1.2fr_auto] lg:gap-x-0 lg:[&>div+div]:border-l lg:[&>div+div]:border-stone-300 lg:[&>div+div]:pl-7">
                        <TitleCell label="Studio" delay={0.85}>
                            {site.name}
                        </TitleCell>
                        {area && (
                            <TitleCell label={tr('Wilayah kerja')} delay={0.92}>
                                {area}
                            </TitleCell>
                        )}
                        {site.about.foundedYear && (
                            <TitleCell
                                label={tr('Berdiri')}
                                delay={0.99}
                                className="border-t border-stone-300 lg:border-t-0"
                            >
                                {site.about.foundedYear}
                            </TitleCell>
                        )}
                        {(hero.trust.value || site.rating) && (
                            <TitleCell
                                label={tr('Ulasan klien')}
                                delay={1.06}
                                className="border-t border-stone-300 lg:border-t-0"
                            >
                                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                    {hero.trust.value ??
                                        site.rating?.value.toLocaleString(
                                            LOKAL,
                                        )}
                                    <Stars value={site.rating?.value ?? 5} />
                                </span>
                                {hero.trust.label && (
                                    <span className="mt-0.5 block font-sans text-xs text-stone-500">
                                        {hero.trust.label}
                                    </span>
                                )}
                            </TitleCell>
                        )}
                        {/* Isyarat gulir (dekoratif) */}
                        <div
                            aria-hidden
                            className="intro-fade hidden items-center gap-4 pr-1 lg:flex"
                            style={{ animationDelay: '1.3s' }}
                        >
                            <span className="text-[0.68rem] font-semibold tracking-[0.2em] text-stone-500 uppercase [writing-mode:vertical-rl]">
                                {tr('Gulir')}
                            </span>
                            <span className="relative h-14 w-px overflow-hidden bg-stone-300">
                                <span className="cue-drop absolute inset-0 bg-clay-500" />
                            </span>
                        </div>
                    </dl>
                </div>
            </div>
        </section>
    );
}
