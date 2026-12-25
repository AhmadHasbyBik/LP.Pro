import { m } from 'framer-motion';
import { tr } from '@/lib/i18n';
import { cn, EASE } from '@/lib/utils';
import type { Site, Stat } from '@/types';
import { ArchMark, Counter, Reveal } from './primitives';

/**
 * Strip angka asimetris di atas "kertas kalkir" gelap: penggaris tergambar,
 * angka menghitung naik, tiap kolom diberi nomor seperti grid struktur.
 */
export function Stats({ stats, site }: { stats: Stat[]; site: Site }) {
    if (!stats.length) return null;

    return (
        <section
            aria-labelledby="angka-title"
            className="grain relative overflow-hidden bg-ink-900 text-stone-50"
        >
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 blueprint [mask-image:linear-gradient(to_bottom,transparent,#000_35%,#000_70%,transparent)] blueprint-dark"
            />
            <ArchMark className="pointer-events-none absolute -bottom-24 -left-16 h-[26rem] w-auto text-stone-50/[0.04]" />

            {/* Penggaris di tepi atas */}
            <m.div
                aria-hidden
                className="absolute inset-x-0 top-0 h-3 origin-left ruler text-brass-400/35"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.6, ease: EASE }}
            />

            <div className="relative z-[2] container-x grid gap-y-4 py-16 sm:py-20 lg:grid-cols-12 lg:items-end lg:gap-x-10 lg:py-28">
                <Reveal className="lg:col-span-3 lg:pb-2">
                    <p className="text-[0.75rem] font-medium tracking-[0.18em] text-brass-300 uppercase">
                        {tr('Dalam angka')}
                    </p>
                    <h2
                        id="angka-title"
                        className="mt-4 font-display text-display-sm text-stone-50"
                    >
                        {tr('Jejak yang')}{' '}
                        <span className="text-brass-300 italic">
                            {tr('bisa diukur')}
                        </span>
                        {site.about.foundedYear
                            ? tr(', sejak {0}.', site.about.foundedYear)
                            : '.'}
                    </h2>
                </Reveal>

                <dl className="grid grid-cols-2 lg:col-span-9 lg:grid-cols-4">
                    {stats.map((stat, i) => (
                        <Reveal
                            key={stat.id}
                            delay={0.1 + i * 0.08}
                            className={cn(
                                'group relative flex flex-col-reverse border-stone-50/10 pt-8 pb-2 lg:border-l lg:pt-0 lg:pl-8',
                                i % 2 === 1 && 'border-l pl-6 sm:pl-8',
                                i < 2 && 'border-b pb-8 lg:border-b-0 lg:pb-2',
                            )}
                        >
                            <dt className="mt-4">
                                <span className="block text-[0.95rem] font-medium tracking-wide text-stone-100">
                                    {stat.label}
                                </span>
                                {stat.description && (
                                    <span className="mt-1 block text-sm text-stone-400">
                                        {stat.description}
                                    </span>
                                )}
                            </dt>
                            <dd className="font-display text-[clamp(2.9rem,1.8rem+3.6vw,5.5rem)] leading-none font-light tracking-[-0.04em] text-stone-50">
                                {stat.prefix}
                                <Counter
                                    value={stat.value}
                                    decimals={stat.decimals}
                                />
                                <span className="text-brass-400 italic">
                                    {stat.suffix}
                                </span>
                            </dd>
                            {/* nomor grid struktur: lingkaran kecil + huruf */}
                            <span
                                aria-hidden
                                className="mb-6 hidden items-center gap-2 text-[0.65rem] font-semibold tracking-[0.2em] text-stone-500 uppercase lg:flex"
                            >
                                <span className="grid size-6 place-items-center rounded-full border border-stone-50/20 font-display text-[0.7rem] tracking-normal text-brass-300 normal-case italic transition-colors duration-500 group-hover:border-brass-400">
                                    {String.fromCharCode(65 + i)}
                                </span>
                                <span className="h-px w-6 bg-stone-50/15" />
                            </span>
                        </Reveal>
                    ))}
                </dl>
            </div>
        </section>
    );
}
