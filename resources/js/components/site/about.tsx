import { Check } from 'lucide-react';
import { bagian, tr } from '@/lib/i18n';
import type { Site } from '@/types';
import { GableReveal, Img, Reveal, SectionLabel, WordReveal } from './primitives';

export function About({ site }: { site: Site }) {
    const { about } = site;
    if (!about.title && !about.body) return null;
    const paragraphs = (about.body ?? '').split(/\n\s*\n/).filter(Boolean);

    return (
        <section id={bagian('kawasan')} aria-labelledby="kawasan-title" className="section-y relative overflow-hidden">
            <div className="container-x relative grid gap-16 lg:grid-cols-12 lg:gap-12">
                <div className="lg:col-span-6 lg:pt-6">
                    <SectionLabel index="01">{about.eyebrow || tr('Tentang kawasan')}</SectionLabel>
                    <WordReveal id="kawasan-title" text={about.title ?? site.name} highlight={tr('hijau')} className="mt-6 font-display text-display-md text-stone-900" />
                    <div className="mt-8 space-y-5 text-lead text-pretty text-stone-600">
                        {paragraphs.map((p, i) => (
                            <Reveal key={i} as="p" delay={0.1 + i * 0.08}>
                                {p}
                            </Reveal>
                        ))}
                    </div>

                    {about.values.length > 0 && (
                        <ul className="mt-12 grid gap-3 sm:grid-cols-2">
                            {about.values.map((value, i) => (
                                <Reveal as="li" key={i} delay={i * 0.07} className="flex gap-4 rounded-2xl bg-stone-100 p-5 ring-1 ring-stone-200">
                                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-pine-600 text-stone-50">
                                        <Check className="size-4" strokeWidth={2.4} aria-hidden />
                                    </span>
                                    <span>
                                        <h3 className="font-bold tracking-tight text-stone-900">{value.title}</h3>
                                        {value.description && <p className="mt-1 text-[0.94rem] leading-relaxed text-stone-600">{value.description}</p>}
                                    </span>
                                </Reveal>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="relative self-start pb-12 lg:col-span-6 lg:pb-0">
                    <GableReveal className="ml-auto aspect-[4/5] w-[86%] bg-pine-100">
                        <Img image={about.image} sizes="(min-width: 1024px) 40vw, 84vw" />
                    </GableReveal>
                    {about.imageSecondary && (
                        <GableReveal shape="rect" delay={0.25} className="absolute bottom-0 left-0 aspect-[4/3] w-[52%] rounded-2xl border-[6px] border-stone-50 bg-stone-200 shadow-[0_30px_60px_-30px_rgb(25_24_21/0.5)]">
                            <Img image={about.imageSecondary} sizes="(min-width: 1024px) 22vw, 50vw" alt="" />
                        </GableReveal>
                    )}
                    {about.foundedYear && (
                        <Reveal delay={0.4} className="absolute top-[18%] left-[4%] rounded-2xl bg-sun-400 px-5 py-4 text-night-950 shadow-[0_20px_40px_-20px_rgb(168_108_23/0.8)]">
                            <p className="text-xs font-semibold tracking-[0.14em] uppercase">{tr('Dibangun sejak')}</p>
                            <p className="text-3xl leading-tight font-bold tracking-[-0.04em]">{about.foundedYear}</p>
                        </Reveal>
                    )}
                </div>
            </div>
        </section>
    );
}
