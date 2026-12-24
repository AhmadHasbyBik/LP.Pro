import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { useRef } from 'react';
import { trackWhatsapp } from '@/lib/analytics';
import { whatsappUrl } from '@/lib/utils';
import type { Hero as HeroData, Site } from '@/types';
import { ArchMark, Img, Magnetic, Stars, WordReveal } from './primitives';

export function Hero({ hero, site }: { hero: HeroData; site: Site }) {
    const ref = useRef<HTMLElement>(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
    const yMain = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '12%']);
    const yOutline = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-6%']);
    const ySmall = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-28%']);

    const wa = whatsappUrl(site.whatsappNumber, site.whatsappMessage);
    const primaryUrl = hero.primaryCta.url || wa || '#kontak';
    const primaryIsWa = !hero.primaryCta.url && !!wa;

    return (
        <section ref={ref} id="beranda" aria-labelledby="hero-title" className="grain relative overflow-hidden bg-stone-50 pt-24 pb-16 sm:pt-28 lg:pt-36 lg:pb-24">
            {/* garis kuningan tipis sebagai benang merah */}
            <div aria-hidden className="pointer-events-none absolute top-0 bottom-0 left-[max(1.25rem,calc((100vw-92rem)/2+4rem))] hidden w-px bg-gradient-to-b from-transparent via-brass-400/40 to-transparent xl:block" />

            <div className="container-x relative z-[2] grid items-end gap-y-12 lg:grid-cols-12 lg:gap-x-10">
                <div className="lg:col-span-7 lg:pb-6 xl:pl-10">
                    {hero.eyebrow && (
                        <p className="intro-fade-left mb-7 flex items-center gap-3 text-[0.8rem] font-medium tracking-[0.18em] text-stone-600 uppercase">
                            <span aria-hidden className="h-px w-10 bg-brass-400" />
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
                        <p className="intro-settle mt-8 max-w-xl text-lead text-pretty text-stone-600">{hero.subtitle}</p>
                    )}

                    <div className="intro-fade-up mt-10 flex flex-wrap items-center gap-x-8 gap-y-5" style={{ animationDelay: '0.7s' }}>
                        <Magnetic>
                            <a
                                href={primaryUrl}
                                {...(primaryIsWa ? { target: '_blank', rel: 'noopener', onClick: () => trackWhatsapp('hero') } : {})}
                                className="group inline-flex items-center gap-3 rounded-full bg-clay-500 py-3 pr-3 pl-7 text-base font-medium text-stone-50 shadow-[0_18px_40px_-18px_rgb(169_72_42/0.8)] transition-colors duration-300 hover:bg-clay-600"
                            >
                                {hero.primaryCta.label || 'Konsultasi Gratis'}
                                <span className="grid size-9 place-items-center rounded-full bg-stone-50 text-clay-600 transition-transform duration-500 ease-soft group-hover:rotate-45">
                                    <ArrowUpRight className="size-4" aria-hidden />
                                </span>
                            </a>
                        </Magnetic>
                        {hero.secondaryCta.label && (
                            <a
                                href={hero.secondaryCta.url || '#portofolio'}
                                className="group inline-flex items-center gap-2 border-b border-stone-400 pb-1 text-base font-medium text-stone-800 transition-colors hover:border-clay-500 hover:text-clay-600"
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
                                <strong className="font-display text-xl font-medium text-stone-900">{hero.trust.value}</strong>{' '}
                                {hero.trust.label}
                            </p>
                        </div>
                    )}
                </div>

                {/* Visual berlapis: lengkung utama + garis kuningan + foto detail */}
                <div className="relative order-first mx-auto w-full max-w-md sm:max-w-lg lg:order-none lg:col-span-5 lg:max-w-none">
                    <m.div aria-hidden style={{ y: yOutline }} className="absolute -inset-x-4 -top-5 bottom-8 arch border border-brass-400/70 sm:-inset-x-6 sm:-top-7" />
                    <div className="intro-arch relative aspect-[6/5] overflow-hidden arch bg-stone-200 sm:aspect-[4/5]" style={{ animationDelay: '0.2s' }}>
                        <m.div style={{ y: yMain }} className="absolute -inset-y-[8%] inset-x-0">
                            <Img image={hero.image} priority sizes="(min-width: 1024px) 42vw, 88vw" />
                        </m.div>
                    </div>

                    {hero.imageSecondary && (
                        <m.div
                            style={{ y: ySmall }}
                            className="absolute -bottom-6 -left-2 w-[30%] sm:-left-10 sm:w-[38%] lg:-left-16"
                        >
                            <div className="intro-pop aspect-[4/5] overflow-hidden rounded-t-full rounded-b-[1.25rem] border-[6px] border-stone-50 bg-stone-200 shadow-[0_30px_60px_-30px_rgb(28_26_23/0.45)]" style={{ animationDelay: '0.75s' }}>
                                <Img image={hero.imageSecondary} sizes="(min-width: 1024px) 16vw, 36vw" alt="" />
                            </div>
                        </m.div>
                    )}

                    {/* Plakat editorial (seperti label karya di galeri arsitektur) */}
                    <div
                        className="intro-fade-up absolute -right-2 bottom-10 hidden max-w-[15rem] rounded-2xl bg-stone-50/90 p-5 shadow-[0_24px_50px_-28px_rgb(28_26_23/0.5)] ring-1 ring-stone-200 backdrop-blur-sm sm:block lg:-right-6"
                        style={{ animationDelay: '1s' }}
                    >
                        <p className="flex items-center gap-2 text-[0.7rem] font-semibold tracking-[0.18em] text-clay-600 uppercase">
                            <ArchMark className="h-4 w-3 text-clay-500" /> {site.about.foundedYear ? `Sejak ${site.about.foundedYear}` : site.name}
                        </p>
                        <span aria-hidden className="mt-3 block h-px w-10 bg-brass-400" />
                        <p className="mt-3 font-display text-lg leading-snug text-stone-900">{site.serviceArea ?? site.city}</p>
                        {site.businessType && <p className="mt-1 text-xs leading-relaxed text-stone-500">{site.businessType}</p>}
                    </div>
                </div>
            </div>
        </section>
    );
}
