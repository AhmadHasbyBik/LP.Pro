import { cn } from '@/lib/utils';
import type { Site, Stat } from '@/types';
import { Counter, Reveal, SeruniMark } from './primitives';

/**
 * Strip angka asimetris: kolom pengantar editorial + angka besar sebagai elemen visual.
 */
export function Stats({ stats, site }: { stats: Stat[]; site: Site }) {
    if (!stats.length) return null;

    return (
        <section aria-labelledby="angka-title" className="grain relative overflow-hidden bg-plum-900 text-stone-50">
            <SeruniMark className="pointer-events-none absolute -bottom-32 -left-24 size-[28rem] text-stone-50/[0.05]" />
            <div className="container-x relative z-[2] grid gap-y-4 py-16 sm:py-20 lg:grid-cols-12 lg:items-end lg:gap-x-10 lg:py-24">
                <Reveal className="lg:col-span-3 lg:pb-2">
                    <p className="text-[0.75rem] font-medium tracking-[0.18em] text-gold-300 uppercase">Dalam angka</p>
                    <h2 id="angka-title" className="mt-4 font-display text-display-sm text-stone-50">
                        Kepercayaan yang <span className="text-rose-300 italic">tumbuh pelan</span>
                        {site.about.foundedYear ? `, sejak ${site.about.foundedYear}.` : '.'}
                    </h2>
                </Reveal>

                <dl className="grid grid-cols-2 lg:col-span-9 lg:grid-cols-4">
                    {stats.map((stat, i) => (
                        <Reveal
                            key={stat.id}
                            delay={0.1 + i * 0.08}
                            className={cn(
                                'flex flex-col-reverse border-stone-50/10 pt-8 pb-2 lg:border-l lg:pt-0 lg:pl-8',
                                i % 2 === 1 && 'border-l pl-6 sm:pl-8',
                                i < 2 && 'border-b pb-8 lg:border-b-0 lg:pb-2',
                                i >= 2 && 'lg:pt-0',
                            )}
                        >
                            <dt className="mt-4">
                                <span className="block text-[0.95rem] font-medium tracking-wide text-stone-100">{stat.label}</span>
                                {stat.description && <span className="mt-1 block text-sm text-stone-400">{stat.description}</span>}
                            </dt>
                            <dd className="font-display text-[clamp(2.4rem,1.4rem+2.8vw,4.25rem)] leading-none font-light tracking-[-0.04em] text-stone-50">
                                {stat.prefix}
                                <Counter value={stat.value} decimals={stat.decimals} />
                                <span className="text-gold-400 italic">{stat.suffix}</span>
                            </dd>
                        </Reveal>
                    ))}
                </dl>
            </div>
        </section>
    );
}
