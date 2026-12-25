import { bagian, tr } from '@/lib/i18n';
import type { Site } from '@/types';
import { FloorPlan } from './drawings';
import {
    ArchReveal,
    CropMarks,
    Dimension,
    Img,
    Reveal,
    SectionLabel,
    WordReveal,
} from './primitives';

export function About({ site }: { site: Site }) {
    const { about } = site;
    if (!about.title && !about.body) return null;
    const paragraphs = (about.body ?? '').split(/\n\s*\n/).filter(Boolean);

    return (
        <section
            id={bagian('tentang')}
            aria-labelledby="tentang-title"
            className="relative overflow-hidden section-y"
        >
            <div className="relative container-x grid gap-16 lg:grid-cols-12 lg:gap-10">
                <div className="relative self-start pb-10 lg:col-span-5 lg:pb-0">
                    <div className="relative w-[82%]">
                        <ArchReveal className="aspect-[3/4] w-full bg-stone-200">
                            <Img
                                image={about.image}
                                sizes="(min-width: 1024px) 34vw, 80vw"
                            />
                        </ArchReveal>
                        {/* garis ukur tinggi di sisi kiri */}
                        <div className="absolute top-0 bottom-0 -left-8 hidden text-stone-400 sm:block lg:-left-10">
                            <Dimension axis="y" label="2.700" delay={0.4} />
                        </div>
                    </div>
                    {about.imageSecondary && (
                        <div className="absolute right-0 -bottom-10 w-[46%] text-clay-500">
                            <Reveal delay={0.5} y={0}>
                                <CropMarks />
                            </Reveal>
                            <ArchReveal
                                shape="rect"
                                delay={0.25}
                                className="aspect-square w-full border-[6px] border-stone-50 bg-stone-200 shadow-[0_30px_60px_-30px_rgb(28_26_23/0.45)]"
                            >
                                <Img
                                    image={about.imageSecondary}
                                    sizes="(min-width: 1024px) 18vw, 44vw"
                                    alt=""
                                />
                            </ArchReveal>
                        </div>
                    )}
                </div>

                <div className="lg:col-span-6 lg:col-start-7 lg:pt-10">
                    <SectionLabel index="01">
                        {about.eyebrow || tr('Tentang kami')}
                    </SectionLabel>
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
                </div>
            </div>

            {/* Meja gambar: denah tergambar + nilai-nilai studio */}
            {about.values.length > 0 && (
                <div className="relative container-x mt-24 lg:mt-36">
                    <div className="relative grid gap-12 border-t border-stone-300 pt-12 lg:grid-cols-12 lg:gap-10 lg:pt-16">
                        <div className="relative lg:col-span-6">
                            <div className="relative rounded-[2px] bg-stone-100/70 blueprint p-5 ring-1 ring-stone-200 sm:p-8">
                                <FloorPlan className="w-full" />
                                <p
                                    aria-hidden
                                    className="mt-5 flex items-center justify-between gap-4 border-t border-stone-300 pt-4 text-[0.65rem] font-semibold tracking-[0.2em] text-stone-500 uppercase"
                                >
                                    <span>{tr('Denah lantai · 1:100')}</span>
                                    <span className="text-clay-600">
                                        {tr('Lembar A—01')}
                                    </span>
                                </p>
                            </div>
                        </div>

                        <div className="lg:col-span-5 lg:col-start-8">
                            <Reveal>
                                <p className="text-[0.8rem] font-medium tracking-[0.18em] text-stone-600 uppercase">
                                    {tr('Cara kami bekerja')}
                                </p>
                            </Reveal>
                            <ul className="mt-6">
                                {about.values.map((value, i) => (
                                    <Reveal
                                        as="li"
                                        key={i}
                                        delay={i * 0.08}
                                        className="group grid grid-cols-[2.75rem_1fr] gap-x-4 border-t border-stone-300 py-6 first:border-t-0 first:pt-0"
                                    >
                                        <span className="grid size-9 place-items-center rounded-full border border-stone-300 font-display text-sm text-clay-500 italic transition-colors duration-500 group-hover:border-clay-500 group-hover:bg-clay-500 group-hover:text-stone-50">
                                            {String(i + 1).padStart(2, '0')}
                                        </span>
                                        <div>
                                            <h3 className="text-lg font-semibold tracking-tight text-stone-900">
                                                {value.title}
                                            </h3>
                                            {value.description && (
                                                <p className="mt-1.5 text-[0.95rem] leading-relaxed text-stone-600">
                                                    {value.description}
                                                </p>
                                            )}
                                        </div>
                                    </Reveal>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
