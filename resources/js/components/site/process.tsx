import { m, useScroll, useSpring } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useRef } from 'react';
import { bagian, tr } from '@/lib/i18n';
import { EASE } from '@/lib/utils';
import type { ProcessStep } from '@/types';
import { Aurora, Reveal, SectionLabel, WordReveal } from './primitives';

export function Process({ steps }: { steps: ProcessStep[] }) {
    const listRef = useRef<HTMLOListElement>(null);
    const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 70%', 'end 60%'] });
    const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

    if (!steps.length) return null;

    return (
        <section id={bagian('alur')} aria-labelledby="alur-title" className="section-y relative overflow-hidden bg-stone-100">
            <Aurora className="opacity-70" />
            <div className="container-x relative z-[2] grid gap-14 lg:grid-cols-12">
                <div className="lg:col-span-5">
                    <div className="lg:sticky lg:top-32">
                        <SectionLabel index="06">{tr('Alur perawatan')}</SectionLabel>
                        <WordReveal
                            id="alur-title"
                            text={tr('Dari konsultasi sampai kontrol, Anda tahu setiap langkahnya.')}
                            highlight={tr('setiap langkahnya.')}
                            className="mt-6 font-display text-display-md text-stone-900"
                        />
                        <Reveal delay={0.1}>
                            <p className="mt-6 max-w-md text-stone-600">
                                {tr('Tidak ada tindakan yang dilakukan tanpa penjelasan dan persetujuan Anda. Dokter yang sama mendampingi dari analisis pertama sampai kontrol.')}
                            </p>
                            <a href={`#${bagian('reservasi')}`} className="group mt-8 inline-flex items-center gap-2 border-b border-stone-400 pb-1 font-medium text-stone-900 transition-colors hover:border-rose-500 hover:text-rose-600">
                                {tr('Jadwalkan konsultasi pertama')}
                                <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:rotate-45" aria-hidden />
                            </a>
                        </Reveal>
                    </div>
                </div>

                <ol ref={listRef} className="relative lg:col-span-6 lg:col-start-7">
                    {/* Garis penghubung yang tergambar saat discroll */}
                    <span aria-hidden className="absolute top-3 bottom-3 left-[1.6rem] w-px bg-stone-300" />
                    <m.span aria-hidden style={{ scaleY }} className="absolute top-3 bottom-3 left-[calc(1.6rem-1px)] w-[3px] origin-top rounded-full bg-gradient-to-b from-rose-300 via-rose-500 to-gold-400 shadow-[0_0_14px_rgb(179_74_97/0.55)]" />

                    {steps.map((step, i) => (
                        <li key={step.id} className="relative grid grid-cols-[3.2rem_1fr] gap-6 pb-8 last:pb-0 sm:gap-8">
                            <m.span
                                className="relative z-[1] grid size-[3.2rem] place-items-center rounded-full border border-stone-300 bg-stone-100 font-display text-lg italic text-stone-900"
                                initial={{ backgroundColor: 'var(--color-stone-100)', color: 'var(--color-stone-900)', borderColor: 'var(--color-stone-300)', boxShadow: '0 0 0 0 rgb(179 74 97 / 0)' }}
                                whileInView={{ backgroundColor: 'var(--color-rose-500)', color: 'var(--color-stone-50)', borderColor: 'var(--color-rose-400)', boxShadow: '0 0 0 8px rgb(237 188 196 / 0.45), 0 14px 30px -10px rgb(179 74 97 / 0.8)' }}
                                viewport={{ once: true, margin: '0px 0px -45% 0px' }}
                                transition={{ duration: 0.6, ease: EASE }}
                            >
                                {String(i + 1).padStart(2, '0')}
                            </m.span>
                            <Reveal className="glass -mt-1 rounded-[1.75rem] p-5 sm:p-6">
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                    <h3 className="font-display text-display-sm text-stone-900">{step.title}</h3>
                                    {step.duration && (
                                        <span className="rounded-full border border-gold-400/60 px-3 py-0.5 text-xs font-medium tracking-wide text-gold-600">{step.duration}</span>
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
