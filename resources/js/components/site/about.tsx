import { bagian, tr } from '@/lib/i18n';
import type { Site } from '@/types';
import { Img, PillReveal, Reveal, SectionLabel, trackSpotlight, WordReveal } from './primitives';

export function About({ site }: { site: Site }) {
    const { about } = site;
    if (!about.title && !about.body) return null;
    const paragraphs = (about.body ?? '').split(/\n\s*\n/).filter(Boolean);

    return (
        <section id={bagian('tentang')} aria-labelledby="tentang-title" className="section-y relative overflow-hidden">
            {/* Tahun berdiri sebagai elemen visual besar */}
            {about.foundedYear && (
                <p
                    aria-hidden
                    className="pointer-events-none absolute right-[-2vw] bottom-[-3vw] font-display text-[clamp(8rem,22vw,22rem)] leading-none font-light tracking-[-0.06em] text-transparent italic select-none [-webkit-text-stroke:1px_var(--color-rose-200)]"
                >
                    {about.foundedYear}
                </p>
            )}

            <div className="container-x relative grid gap-16 lg:grid-cols-12 lg:gap-10">
                <div className="relative self-start pb-10 lg:col-span-5 lg:pb-0">
                    <div aria-hidden className="blob absolute top-[2%] left-0 aspect-[3/4] w-[82%] bg-gradient-to-br from-rose-100 via-rose-50 to-gold-100/70" style={{ animationDuration: '20s' }} />
                    <div aria-hidden className="absolute top-[8%] left-[4%] aspect-[3/4] w-[70%] rounded-full border border-gold-400/60" />
                    <PillReveal className="relative ml-[10%] aspect-[3/4] w-[70%] bg-rose-100">
                        <Img image={about.image} sizes="(min-width: 1024px) 30vw, 70vw" />
                    </PillReveal>
                    {about.imageSecondary && (
                        <PillReveal delay={0.25} className="absolute right-0 -bottom-10 aspect-square w-[44%] border-[6px] border-stone-50 bg-rose-100 shadow-[0_30px_60px_-30px_rgb(34_18_27/0.45)]">
                            <Img image={about.imageSecondary} sizes="(min-width: 1024px) 18vw, 44vw" alt="" />
                        </PillReveal>
                    )}
                </div>

                <div className="lg:col-span-6 lg:col-start-7 lg:pt-10">
                    <SectionLabel index="01">{about.eyebrow || tr('Tentang klinik')}</SectionLabel>
                    <WordReveal
                        id="tentang-title"
                        text={about.title ?? site.name}
                        className="mt-6 font-display text-display-md text-stone-900"
                    />
                    <div className="mt-8 space-y-5 text-lead text-pretty text-stone-600">
                        {paragraphs.map((p, i) => (
                            <Reveal key={i} as="p" delay={0.1 + i * 0.08}>
                                {p}
                            </Reveal>
                        ))}
                    </div>

                    {about.values.length > 0 && (
                        <ul className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2">
                            {about.values.map((value, i) => (
                                <Reveal as="li" key={i} delay={i * 0.08} onPointerMove={trackSpotlight} className="glass spotlight overflow-hidden rounded-[1.75rem] p-6 transition-transform duration-700 ease-soft hover:-translate-y-1">
                                    <span className="font-display text-base text-rose-500 italic">{String(i + 1).padStart(2, '0')}</span>
                                    <h3 className="mt-2 text-lg font-semibold tracking-tight text-stone-900">{value.title}</h3>
                                    {value.description && <p className="mt-2 text-[0.95rem] leading-relaxed text-stone-600">{value.description}</p>}
                                </Reveal>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </section>
    );
}
