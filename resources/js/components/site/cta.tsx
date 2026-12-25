import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useRef } from 'react';
import { trackWhatsapp } from '@/lib/analytics';
import { bagian, tr } from '@/lib/i18n';
import { whatsappUrl } from '@/lib/utils';
import type { Site } from '@/types';
import { Magnetic, Reveal, IkonTanya, WordReveal } from './primitives';

/** Deretan atap rumah di kaki section: siluet kawasan, latar khas brand. */
function Rooflines() {
    const houses = [
        { x: 0, w: 120, h: 70 },
        { x: 128, w: 96, h: 96 },
        { x: 232, w: 140, h: 60 },
        { x: 380, w: 104, h: 110 },
        { x: 492, w: 132, h: 74 },
        { x: 632, w: 92, h: 92 },
        { x: 732, w: 150, h: 64 },
        { x: 890, w: 110, h: 104 },
        { x: 1008, w: 128, h: 70 },
        { x: 1144, w: 96, h: 88 },
    ];
    return (
        <svg viewBox="0 0 1240 200" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-[55%] w-full" aria-hidden>
            {houses.map(({ x, w, h }, i) => {
                const base = 200;
                const wall = base - h;
                const roof = wall - w * 0.32;
                return (
                    <g key={i} fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" opacity={0.55 - (i % 3) * 0.12}>
                        <path d={`M${x} ${wall}L${x + w / 2} ${roof}L${x + w} ${wall}`} />
                        <path d={`M${x + 8} ${wall - 2}V${base}M${x + w - 8} ${wall - 2}V${base}`} />
                        <rect x={x + w / 2 - 9} y={base - 30} width="18" height="30" />
                    </g>
                );
            })}
            {/* Pohon bulat di sela rumah */}
            {[124, 376, 628, 886, 1140].map((x, i) => (
                <g key={x} fill="currentColor" opacity={0.12 + (i % 2) * 0.05}>
                    <circle cx={x} cy={150} r={20} />
                    <rect x={x - 1.5} y={160} width="3" height="40" />
                </g>
            ))}
        </svg>
    );
}

export function Cta({ site }: { site: Site }) {
    const ref = useRef<HTMLElement>(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
    const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['8%', '-4%']);
    const wa = whatsappUrl(site.whatsappNumber, site.whatsappMessage);

    return (
        <section ref={ref} aria-labelledby="cta-title" className="relative overflow-hidden bg-pine-600 text-stone-50">
            <div aria-hidden className="siteplan-light absolute inset-0" />
            <m.div style={{ y }} className="absolute inset-0 text-pine-200">
                <Rooflines />
            </m.div>
            <div className="container-x relative flex flex-col items-start pt-24 pb-40 sm:pt-32 sm:pb-52 lg:items-center lg:pt-36 lg:pb-60 lg:text-center">
                <Reveal>
                    <p className="inline-flex items-center gap-2 rounded-full bg-sun-400 px-4 py-1.5 text-[0.78rem] font-bold tracking-[0.12em] text-night-950 uppercase">{tr('Survei & konsultasi KPR gratis')}</p>
                </Reveal>
                <WordReveal
                    id="cta-title"
                    text={site.cta.title || tr('Siap pulang ke rumah baru?')}
                    highlight={tr('rumah')}
                    highlightClassName="text-sun-300"
                    className="mt-7 max-w-4xl font-display text-display-lg text-stone-50"
                />
                {site.cta.body && (
                    <Reveal delay={0.15}>
                        <p className="mt-7 max-w-xl text-lead text-pine-50">{site.cta.body}</p>
                    </Reveal>
                )}
                <Reveal delay={0.25} className="mt-11 flex flex-wrap items-center gap-x-8 gap-y-5 lg:justify-center">
                    <Magnetic>
                        <a
                            href={wa ?? `#${bagian('kontak')}`}
                            target={wa ? '_blank' : undefined}
                            rel="noopener"
                            onClick={() => wa && trackWhatsapp('cta_banner')}
                            className="group inline-flex items-center gap-3 rounded-2xl bg-stone-50 py-3 pr-3 pl-5 text-base font-bold text-pine-800 shadow-[0_24px_50px_-20px_rgb(10_21_16/0.7)] transition-colors hover:bg-sun-100"
                        >
                            <IkonTanya wa={!!wa} className="size-5" />
                            {site.cta.buttonLabel}
                            <span className="grid size-9 place-items-center rounded-xl bg-pine-600 text-stone-50 transition-transform duration-500 ease-soft group-hover:rotate-45">
                                <ArrowUpRight className="size-4" aria-hidden />
                            </span>
                        </a>
                    </Magnetic>
                    {wa && (
                        <a href={`#${bagian('kontak')}`} className="border-b-2 border-pine-300 pb-1 font-semibold text-stone-50 transition-colors hover:border-stone-50">
                            {tr('atau isi formulir jadwal survei')}
                        </a>
                    )}
                </Reveal>
            </div>
        </section>
    );
}
