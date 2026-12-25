import { m, useScroll, useSpring } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useRef } from 'react';
import { bagian, tr } from '@/lib/i18n';
import { EASE } from '@/lib/utils';
import type { ProcessStep } from '@/types';
import { Reveal, SectionLabel, WordReveal } from './primitives';

export function Process({ steps }: { steps: ProcessStep[] }) {
    const listRef = useRef<HTMLOListElement>(null);
    const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 70%', 'end 60%'] });
    const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

    if (!steps.length) return null;

    return (
        <section id={bagian('cara-membeli')} aria-labelledby="cara-membeli-title" className="section-y relative bg-stone-100">
            <div className="container-x grid gap-14 lg:grid-cols-12">
                <div className="lg:col-span-5">
                    <div className="lg:sticky lg:top-32">
                        <SectionLabel index="06">{tr('Cara membeli')}</SectionLabel>
                        <WordReveal
                            id="cara-membeli-title"
                            text={tr('Dari survei sampai terima kunci, didampingi di setiap langkah.')}
                            highlight={tr('didampingi')}
                            className="mt-6 font-display text-display-md text-stone-900"
                        />
                        <Reveal delay={0.1}>
                            <p className="mt-6 max-w-md text-stone-600">
                                {tr('Satu marketing in-house mendampingi Anda dari kunjungan pertama, pengajuan KPR, sampai serah terima. Semua biaya ditulis di awal, tanpa biaya tambahan di tengah jalan.')}
                            </p>
                            <a href={`#${bagian('kontak')}`} className="group mt-8 inline-flex items-center gap-2 border-b-2 border-stone-300 pb-1 font-semibold text-stone-900 transition-colors hover:border-pine-500 hover:text-pine-700">
                                {tr('Jadwalkan survei lokasi')}
                                <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:rotate-45" aria-hidden />
                            </a>
                        </Reveal>
                    </div>
                </div>

                <ol ref={listRef} className="relative lg:col-span-6 lg:col-start-7">
                    {/* Garis penghubung yang tergambar saat discroll */}
                    <span aria-hidden className="absolute top-3 bottom-3 left-[1.6rem] w-px bg-stone-300" />
                    <m.span aria-hidden style={{ scaleY }} className="absolute top-3 bottom-3 left-[1.6rem] w-0.5 origin-top -translate-x-px bg-pine-500" />

                    {steps.map((step, i) => (
                        <li key={step.id} className="relative grid grid-cols-[3.2rem_1fr] gap-6 pb-14 last:pb-0 sm:gap-8">
                            <m.span
                                className="relative z-[1] grid size-[3.2rem] place-items-center rounded-2xl border border-stone-300 bg-stone-100 text-lg font-bold text-stone-900"
                                initial={{ backgroundColor: 'var(--color-stone-100)', color: 'var(--color-stone-900)', borderColor: 'var(--color-stone-300)' }}
                                whileInView={{ backgroundColor: 'var(--color-pine-600)', color: 'var(--color-stone-50)', borderColor: 'var(--color-pine-600)' }}
                                viewport={{ once: true, margin: '0px 0px -45% 0px' }}
                                transition={{ duration: 0.5, ease: EASE }}
                            >
                                {String(i + 1).padStart(2, '0')}
                            </m.span>
                            <Reveal className="pt-2.5">
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                    <h3 className="font-display text-display-sm text-stone-900">{step.title}</h3>
                                    {step.duration && (
                                        <span className="rounded-lg bg-sun-100 px-2.5 py-1 text-xs font-semibold text-sun-700">{step.duration}</span>
                                    )}
                                </div>
                                {step.description && <p className="mt-3 max-w-lg leading-relaxed text-stone-600">{step.description}</p>}
                            </Reveal>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
