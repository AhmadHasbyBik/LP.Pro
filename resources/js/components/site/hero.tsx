import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { useRef } from 'react';
import { trackWhatsapp } from '@/lib/analytics';
import { formatRupiah, whatsappUrl } from '@/lib/utils';
import type { Hero as HeroData, Service, Site } from '@/types';
import { Img, Magnetic, SeruniMark, Stars, WordReveal } from './primitives';

export function Hero({ hero, site, services = [] }: { hero: HeroData; site: Site; services?: Service[] }) {
    const ref = useRef<HTMLElement>(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
    const yMain = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '10%']);
    const yRings = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-8%']);
    const ySmall = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-30%']);

    const wa = whatsappUrl(site.whatsappNumber, site.whatsappMessage);
    const primaryUrl = hero.primaryCta.url || '#reservasi';
    const primaryIsWa = !!wa && primaryUrl === wa;

    // Perawatan termurah, untuk kartu "mulai Rp…".
    const cheapest = services.filter((s) => s.priceFrom).sort((a, b) => (a.priceFrom ?? 0) - (b.priceFrom ?? 0))[0];

    return (
        <section ref={ref} id="beranda" aria-labelledby="hero-title" className="grain relative overflow-hidden bg-stone-50 pt-24 pb-16 sm:pt-28 lg:pt-36 lg:pb-24">
            {/* cahaya lembut di belakang visual */}
            <div aria-hidden className="pointer-events-none absolute -top-40 right-[-12%] size-[46rem] rounded-full bg-rose-100/60 blur-3xl" />

            <div className="container-x relative z-[2] grid items-center gap-y-14 lg:grid-cols-12 lg:gap-x-10">
                <div className="lg:col-span-7 lg:pb-6">
                    {hero.eyebrow && (
                        <p className="intro-fade-left mb-7 inline-flex items-center gap-2.5 rounded-full bg-rose-50 py-1.5 pr-4 pl-2 text-[0.75rem] font-semibold tracking-[0.14em] text-rose-700 uppercase ring-1 ring-rose-100">
                            <SeruniMark className="size-5 text-rose-500" />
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
                        // Tanpa fade: paragraf ini elemen LCP di mobile.
                        <p className="intro-settle mt-8 max-w-xl text-lead text-pretty text-stone-600">{hero.subtitle}</p>
                    )}

                    <div className="intro-fade-up mt-10 flex flex-wrap items-center gap-x-8 gap-y-5" style={{ animationDelay: '0.7s' }}>
                        <Magnetic>
                            <a
                                href={primaryUrl}
                                {...(primaryIsWa ? { target: '_blank', rel: 'noopener', onClick: () => trackWhatsapp('hero') } : {})}
                                className="group inline-flex items-center gap-3 rounded-full bg-rose-500 py-3 pr-3 pl-7 text-base font-semibold text-stone-50 shadow-[0_18px_40px_-18px_rgb(179_74_97/0.85)] transition-colors duration-300 hover:bg-rose-600"
                            >
                                {hero.primaryCta.label || 'Reservasi Sekarang'}
                                <span className="grid size-9 place-items-center rounded-full bg-stone-50 text-rose-600 transition-transform duration-500 ease-soft group-hover:rotate-45">
                                    <ArrowUpRight className="size-4" aria-hidden />
                                </span>
                            </a>
                        </Magnetic>
                        {hero.secondaryCta.label && (
                            <a
                                href={hero.secondaryCta.url || '#perawatan'}
                                className="group inline-flex items-center gap-2 border-b border-stone-400 pb-1 text-base font-medium text-stone-800 transition-colors hover:border-rose-500 hover:text-rose-600"
                            >
                                {hero.secondaryCta.label}
                                <ArrowDownRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" aria-hidden />
                            </a>
                        )}
                    </div>

                    {(hero.trust.value || site.rating) && (
                        <div className="intro-fade mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-stone-200 pt-6" style={{ animationDelay: '0.9s' }}>
                            <div className="flex items-center gap-4">
                                <Stars value={site.rating?.value ?? 5} />
                                <p className="text-sm text-stone-600">
                                    <strong className="font-display text-xl font-medium text-stone-900">{hero.trust.value}</strong>{' '}
                                    {hero.trust.label}
                                </p>
                            </div>
                            <p className="flex items-center gap-2 text-sm text-stone-600">
                                <ShieldCheck className="size-4 text-rose-500" strokeWidth={1.6} aria-hidden />
                                Ditangani dokter bersertifikat
                            </p>
                        </div>
                    )}
                </div>

                {/* Visual: kapsul utama + riak konsentris + foto detail bulat */}
                <div className="relative order-first mx-auto w-full max-w-[19rem] sm:max-w-sm lg:order-none lg:col-span-5 lg:max-w-[25rem]">
                    <m.div
                        aria-hidden
                        style={{ y: yRings }}
                        className="ripple absolute top-1/2 left-1/2 size-[165%] -translate-x-1/2 -translate-y-1/2 rounded-full text-gold-500 [mask-image:radial-gradient(circle,black_25%,transparent_68%)]"
                    />
                    <div className="intro-pill relative aspect-[5/6] overflow-hidden rounded-[999px] bg-rose-100 sm:aspect-[3/4]" style={{ animationDelay: '0.2s' }}>
                        <m.div style={{ y: yMain }} className="absolute -inset-y-[8%] inset-x-0">
                            <Img image={hero.image} priority sizes="(min-width: 1024px) 28vw, 80vw" />
                        </m.div>
                    </div>

                    {hero.imageSecondary && (
                        <m.div style={{ y: ySmall }} className="absolute -bottom-4 -left-8 w-[40%] sm:-left-16 sm:w-[44%]">
                            <div className="intro-pop aspect-square overflow-hidden rounded-full border-[6px] border-stone-50 bg-rose-100 shadow-[0_30px_60px_-30px_rgb(34_18_27/0.5)]" style={{ animationDelay: '0.75s' }}>
                                <Img image={hero.imageSecondary} sizes="(min-width: 1024px) 12vw, 34vw" alt="" />
                            </div>
                        </m.div>
                    )}

                    {/* Kartu harga: langsung menjawab "mulai berapa?" */}
                    <div
                        className="intro-fade-up absolute top-8 -right-6 max-w-[12.5rem] rounded-3xl bg-stone-50/90 p-4 shadow-[0_24px_50px_-28px_rgb(34_18_27/0.55)] ring-1 ring-rose-100 backdrop-blur-sm sm:-right-14 sm:max-w-[14rem] sm:p-5"
                        style={{ animationDelay: '1s' }}
                    >
                        <p className="text-[0.66rem] font-semibold tracking-[0.16em] text-rose-600 uppercase">{cheapest ? 'Perawatan mulai' : 'Berdiri sejak'}</p>
                        <p className="mt-1.5 font-display text-2xl leading-none font-medium text-stone-900">
                            {cheapest ? formatRupiah(cheapest.priceFrom!) : (site.about.foundedYear ?? '')}
                        </p>
                        <span aria-hidden className="mt-3 block h-px w-10 bg-gold-400" />
                        <p className="mt-2.5 text-xs leading-relaxed text-stone-500">
                            {cheapest ? [cheapest.title, cheapest.priceUnit?.replace(/^\/\s*/, 'per ')].filter(Boolean).join(' · ') : site.businessType}
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
