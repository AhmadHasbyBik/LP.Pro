import { tr } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { Site, Stat } from '@/types';
import { Counter, Reveal, RoofMark } from './primitives';

/**
 * Strip angka di atas latar siteplan gelap: angka besar sebagai elemen visual,
 * seperti tabel data kawasan di brosur.
 */
export function Stats({ stats, site }: { stats: Stat[]; site: Site }) {
    if (!stats.length) return null;

    return (
        <section aria-labelledby="angka-title" className="siteplan-light relative overflow-hidden bg-night-900 text-stone-50">
            <RoofMark className="pointer-events-none absolute -right-10 -bottom-16 h-[22rem] w-auto text-stone-50/[0.04]" />
            <div className="container-x relative grid gap-y-6 py-16 sm:py-20 lg:grid-cols-12 lg:items-end lg:gap-x-10 lg:py-24">
                <Reveal className="lg:col-span-3 lg:pb-2">
                    <p className="text-[0.75rem] font-semibold tracking-[0.16em] text-sun-300 uppercase">{tr('Kawasan dalam angka')}</p>
                    <h2 id="angka-title" className="mt-4 font-display text-display-sm text-stone-50">
                        {tr('Lapang, hijau, dan')}{' '}<span className="text-sun-300">{tr('dekat ke mana-mana')}</span>
                        {site.about.foundedYear ? tr('. Dibangun sejak {0}.', site.about.foundedYear) : '.'}
                    </h2>
                </Reveal>

                <dl className="grid grid-cols-2 gap-3 lg:col-span-9 lg:grid-cols-4">
                    {stats.map((stat, i) => (
                        <Reveal
                            key={stat.id}
                            delay={0.1 + i * 0.08}
                            className={cn('flex flex-col-reverse rounded-2xl p-5 ring-1 sm:p-6', i === 0 ? 'bg-pine-600 ring-pine-500' : 'bg-night-800/80 ring-stone-50/10')}
                        >
                            <dt className="mt-3">
                                <span className="block text-[0.95rem] font-semibold text-stone-50">{stat.label}</span>
                                {stat.description && <span className={cn('mt-1 block text-sm', i === 0 ? 'text-pine-100' : 'text-stone-400')}>{stat.description}</span>}
                            </dt>
                            <dd className="text-[clamp(2.4rem,1.6rem+2.8vw,4.25rem)] leading-none font-bold tracking-[-0.05em] text-stone-50">
                                {stat.prefix}
                                <Counter value={stat.value} decimals={stat.decimals} />
                                <span className={cn('ml-0.5 text-[0.55em] tracking-[-0.03em]', i === 0 ? 'text-sun-300' : 'text-sun-400')}>{stat.suffix}</span>
                            </dd>
                        </Reveal>
                    ))}
                </dl>
            </div>
        </section>
    );
}
