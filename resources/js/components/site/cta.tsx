import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useRef } from 'react';
import { trackWhatsapp } from '@/lib/analytics';
import { whatsappUrl } from '@/lib/utils';
import type { Site } from '@/types';
import { Magnetic, Reveal, WhatsappIcon, WordReveal } from './primitives';

/** Motif riak konsentris (tetes serum di permukaan air): latar khas brand */
function Ripples() {
    return (
        <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
            {Array.from({ length: 10 }, (_, i) => (
                <ellipse key={i} cx="400" cy="300" rx={60 + i * 62} ry={(60 + i * 62) * 0.62} fill="none" stroke="currentColor" strokeWidth="1" opacity={0.55 - i * 0.045} />
            ))}
        </svg>
    );
}

export function Cta({ site }: { site: Site }) {
    const ref = useRef<HTMLElement>(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
    const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['10%', '-10%']);
    const wa = whatsappUrl(site.whatsappNumber, site.whatsappMessage);

    return (
        <section ref={ref} aria-labelledby="cta-title" className="grain relative overflow-hidden bg-rose-600 text-stone-50">
            <m.div style={{ y }} className="absolute inset-x-0 -inset-y-[10%] text-rose-200">
                <Ripples />
            </m.div>
            <div className="container-x relative z-[2] flex flex-col items-start py-24 sm:py-32 lg:items-center lg:py-40 lg:text-center">
                <Reveal>
                    <p className="flex items-center gap-3 text-[0.8rem] font-medium tracking-[0.18em] text-rose-100 uppercase">
                        <span aria-hidden className="h-px w-10 bg-gold-300" /> Analisis kulit pertama gratis
                    </p>
                </Reveal>
                <WordReveal
                    id="cta-title"
                    text={site.cta.title || 'Kulit sehat dimulai dari satu percakapan.'}
                    highlight="satu percakapan."
                    highlightClassName="text-gold-200"
                    className="mt-7 max-w-4xl font-display text-display-lg text-stone-50"
                />
                {site.cta.body && (
                    <Reveal delay={0.15}>
                        <p className="mt-7 max-w-xl text-lead text-rose-50">{site.cta.body}</p>
                    </Reveal>
                )}
                <Reveal delay={0.25} className="mt-11 flex flex-wrap items-center gap-x-8 gap-y-5 lg:justify-center">
                    <Magnetic>
                        <a
                            href={wa ?? '#kontak'}
                            target={wa ? '_blank' : undefined}
                            rel="noopener"
                            onClick={() => wa && trackWhatsapp('cta_banner')}
                            className="group inline-flex items-center gap-3 rounded-full bg-stone-50 py-3 pr-3 pl-6 text-base font-semibold text-rose-700 shadow-[0_24px_50px_-20px_rgb(70_27_39/0.6)] transition-colors hover:bg-gold-200"
                        >
                            <WhatsappIcon className="size-5" />
                            {site.cta.buttonLabel}
                            <span className="grid size-9 place-items-center rounded-full bg-rose-500 text-stone-50 transition-transform duration-500 ease-soft group-hover:rotate-45">
                                <ArrowUpRight className="size-4" aria-hidden />
                            </span>
                        </a>
                    </Magnetic>
                    <a href="#reservasi" className="border-b border-rose-200 pb-1 font-medium text-stone-50 transition-colors hover:border-stone-50">
                        atau pilih jadwal reservasi
                    </a>
                </Reveal>
            </div>
        </section>
    );
}
