import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useRef } from 'react';
import { trackWhatsapp } from '@/lib/analytics';
import { bagian, tr } from '@/lib/i18n';
import { whatsappUrl } from '@/lib/utils';
import type { Site } from '@/types';
import { ArchesDrawing } from './drawings';
import { Magnetic, Reveal, IkonTanya, WordReveal } from './primitives';

export function Cta({ site }: { site: Site }) {
    const ref = useRef<HTMLElement>(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ['start end', 'end start'],
    });
    const y = useTransform(
        scrollYProgress,
        [0, 1],
        reduce ? ['0%', '0%'] : ['10%', '-10%'],
    );
    const wa = whatsappUrl(site.whatsappNumber, site.whatsappMessage);

    return (
        <section
            ref={ref}
            aria-labelledby="cta-title"
            className="grain relative overflow-hidden bg-clay-500 text-stone-50"
        >
            <m.div
                style={{ y }}
                className="absolute inset-x-0 -inset-y-[10%] text-clay-200"
            >
                <ArchesDrawing className="absolute inset-0 size-full" />
            </m.div>
            {/* penggaris tepi atas & bawah */}
            <div
                aria-hidden
                className="absolute inset-x-0 top-0 h-3 ruler text-clay-200/40"
            />
            <div
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-3 rotate-180 ruler text-clay-200/40"
            />
            <div className="relative z-[2] container-x flex flex-col items-start py-24 sm:py-32 lg:items-center lg:py-40 lg:text-center">
                <Reveal>
                    <p className="flex items-center gap-3 text-[0.8rem] font-medium tracking-[0.18em] text-clay-100 uppercase">
                        <span aria-hidden className="h-px w-10 bg-brass-300" />{' '}
                        {tr('Konsultasi pertama gratis')}
                    </p>
                </Reveal>
                <WordReveal
                    id="cta-title"
                    text={site.cta.title || tr('Siap memulai ruang impian Anda?')}
                    highlight={tr('ruang')}
                    highlightClassName="text-brass-200"
                    className="mt-7 max-w-4xl font-display text-display-lg text-stone-50"
                />
                {site.cta.body && (
                    <Reveal delay={0.15}>
                        <p className="mt-7 max-w-xl text-lead text-clay-50">
                            {site.cta.body}
                        </p>
                    </Reveal>
                )}
                <Reveal
                    delay={0.25}
                    className="mt-11 flex flex-wrap items-center gap-x-8 gap-y-5 lg:justify-center"
                >
                    <Magnetic>
                        <a
                            href={wa ?? `#${bagian('kontak')}`}
                            target={wa ? '_blank' : undefined}
                            rel="noopener"
                            onClick={() => wa && trackWhatsapp('cta_banner')}
                            className="group inline-flex items-center gap-3 rounded-full bg-stone-50 py-3 pr-3 pl-6 text-base font-semibold text-clay-700 shadow-[0_24px_50px_-20px_rgb(58_24_14/0.6)] transition-colors hover:bg-brass-200"
                        >
                            <IkonTanya wa={!!wa} className="size-5" />
                            {site.cta.buttonLabel}
                            <span className="grid size-9 place-items-center rounded-full bg-clay-500 text-stone-50 transition-transform duration-500 ease-soft group-hover:rotate-45">
                                <ArrowUpRight className="size-4" aria-hidden />
                            </span>
                        </a>
                    </Magnetic>
                    {wa && (
                        <a
                            href={`#${bagian('kontak')}`}
                            className="border-b border-clay-200 pb-1 font-medium text-stone-50 transition-colors hover:border-stone-50"
                        >
                            {tr('atau kirim pesan lewat formulir')}
                        </a>
                    )}
                </Reveal>
            </div>
        </section>
    );
}
