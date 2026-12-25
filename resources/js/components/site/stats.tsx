import { tr } from '@/lib/i18n';
import type { Site, Stat } from '@/types';
import { Aurora, Counter, Reveal, SeruniMark } from './primitives';

/**
 * Strip angka asimetris: kolom pengantar editorial + angka besar sebagai elemen visual.
 */
export function Stats({ stats, site }: { stats: Stat[]; site: Site }) {
    if (!stats.length) return null;

    return (
        <section aria-labelledby="angka-title" className="grain relative overflow-hidden bg-plum-900 text-stone-50">
            <Aurora tone="dark" />
            <SeruniMark className="animate-spin-slow pointer-events-none absolute -bottom-32 -left-24 size-[28rem] text-stone-50/[0.05]" />
            <div className="container-x relative z-[2] grid gap-y-4 py-16 sm:py-20 lg:grid-cols-12 lg:items-end lg:gap-x-10 lg:py-24">
                <Reveal className="lg:col-span-3 lg:pb-2">
                    <p className="text-[0.75rem] font-medium tracking-[0.18em] text-gold-300 uppercase">{tr('Dalam angka')}</p>
                    <h2 id="angka-title" className="mt-4 font-display text-display-sm text-stone-50">
                        {tr('Kepercayaan yang')}{' '}<span className="text-rose-300 italic">{tr('tumbuh pelan')}</span>
                        {site.about.foundedYear ? tr(', sejak {0}.', site.about.foundedYear) : '.'}
                    </h2>
                </Reveal>

                <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-9 lg:grid-cols-4">
                    {stats.map((stat, i) => (
                        <Reveal
                            key={stat.id}
                            delay={0.1 + i * 0.08}
                            className="glass-dark group relative flex flex-col-reverse justify-end overflow-hidden rounded-[1.75rem] p-5 transition-transform duration-700 ease-soft hover:-translate-y-1 sm:rounded-[2rem] sm:p-7"
                        >
                            <span aria-hidden className="absolute -top-10 -right-10 size-28 rounded-full bg-rose-400/20 blur-2xl transition-opacity duration-700 group-hover:opacity-100 sm:opacity-60" />
                            <dt className="relative mt-4">
                                <span className="block text-[0.95rem] font-medium tracking-wide text-stone-100">{stat.label}</span>
                                {stat.description && <span className="mt-1 block text-sm text-stone-400">{stat.description}</span>}
                            </dt>
                            <dd className="relative font-display text-[clamp(2.2rem,1.4rem+2.4vw,3.75rem)] leading-none font-light tracking-[-0.04em] text-stone-50">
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
