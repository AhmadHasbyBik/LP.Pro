import { AnimatePresence, LayoutGroup, m } from 'framer-motion';
import { Expand } from 'lucide-react';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { bagian, tr } from '@/lib/i18n';
import { cn, EASE } from '@/lib/utils';
import type { PortfolioItem } from '@/types';
import { Aurora, Img, Reveal, SectionLabel, WordReveal } from './primitives';

// Lightbox baru dimuat saat dibutuhkan (code-splitting).
const Lightbox = lazy(() => import('./lightbox'));

function useColumnCount(): number {
    const [cols, setCols] = useState(3);
    useEffect(() => {
        const update = () => setCols(window.innerWidth >= 1024 ? 3 : 2);
        update();
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, []);
    return cols;
}

/** Masonry: taruh item ke kolom paling pendek (berdasarkan rasio gambar). */
function distribute(items: PortfolioItem[], cols: number): PortfolioItem[][] {
    const columns: PortfolioItem[][] = Array.from({ length: cols }, () => []);
    const heights = new Array(cols).fill(0);
    for (const item of items) {
        const ratio = item.image?.width && item.image.height ? item.image.height / item.image.width : 1;
        const target = heights.indexOf(Math.min(...heights));
        columns[target].push(item);
        heights[target] += ratio;
    }
    return columns;
}

export function Portfolio({ items, categories }: { items: PortfolioItem[]; categories: string[] }) {
    const [filter, setFilter] = useState<string>(tr('Semua'));
    const [openIndex, setOpenIndex] = useState<number | null>(null);
    const lastTrigger = useRef<HTMLButtonElement | null>(null);
    const cols = useColumnCount();

    const filtered = useMemo(() => (filter === tr('Semua') ? items : items.filter((i) => i.category === filter)), [items, filter]);
    const columns = useMemo(() => distribute(filtered, cols), [filtered, cols]);

    if (!items.length) return null;
    const tabs = [tr('Semua'), ...categories];

    return (
        <section id={bagian('galeri')} aria-labelledby="galeri-title" className="section-y relative overflow-hidden bg-stone-50">
            <Aurora className="opacity-50" />
            <div className="container-x relative z-[2]">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
                    <div className="min-w-0 lg:col-span-6">
                        <SectionLabel index="05">{tr('Galeri klinik')}</SectionLabel>
                        <WordReveal id="galeri-title" text={tr('Ruang yang tenang, alat yang terawat, tangan yang terlatih.')} highlight={tr('tenang,')} className="mt-6 font-display text-display-md text-stone-900" />
                    </div>
                    <Reveal className="min-w-0 lg:col-span-6 lg:flex lg:justify-end" delay={0.1}>
                        <div role="group" aria-label={tr('Filter kategori')} className="scrollbar-none -mx-5 flex gap-1 overflow-x-auto px-5 pb-1 sm:glass sm:mx-0 sm:flex-wrap sm:rounded-full sm:p-1.5">
                            {tabs.map((tab) => {
                                const active = filter === tab;
                                const count = tab === tr('Semua') ? items.length : items.filter((i) => i.category === tab).length;
                                return (
                                    <button
                                        key={tab}
                                        type="button"
                                        onClick={() => setFilter(tab)}
                                        aria-pressed={active}
                                        className={cn('relative shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300', active ? 'text-stone-50' : 'text-stone-600 hover:text-stone-900')}
                                    >
                                        {active && <m.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-gradient-to-br from-plum-800 to-plum-950 shadow-[0_10px_24px_-12px_rgb(24_12_19/0.8)]" transition={{ type: 'spring', stiffness: 380, damping: 34 }} />}
                                        <span className="relative">
                                            {tab}
                                            <sup className={cn('ml-1 text-[0.65rem]', active ? 'text-gold-300' : 'text-stone-400')}>{count}</sup>
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </Reveal>
                </div>

                <p className="sr-only" aria-live="polite">
                    {tr('Menampilkan')}{' '}{filtered.length}{' '}{tr('foto')}{filter !== tr('Semua') ? tr(' kategori {0}', filter) : ''}.
                </p>

                <LayoutGroup>
                    <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-5 lg:mt-16 lg:grid-cols-3">
                        {columns.map((column, c) => (
                            <div key={c} className="flex min-w-0 flex-col gap-3 sm:gap-5">
                                <AnimatePresence mode="popLayout" initial={false}>
                                    {column.map((item) => {
                                        const index = filtered.indexOf(item);
                                        return (
                                            <m.figure
                                                key={item.id}
                                                layoutId={`galeri-${item.id}`}
                                                layout
                                                initial={{ opacity: 0, scale: 0.96 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.96 }}
                                                transition={{ duration: 0.5, ease: EASE }}
                                                className="group relative overflow-hidden rounded-2xl bg-rose-100 shadow-[0_30px_60px_-40px_rgb(70_27_39/0.55)] transition-[border-radius,box-shadow] duration-700 ease-soft hover:rounded-[2.5rem] hover:shadow-[0_40px_70px_-36px_rgb(70_27_39/0.65)] sm:rounded-[1.75rem]"
                                            >
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        lastTrigger.current = e.currentTarget;
                                                        setOpenIndex(index);
                                                    }}
                                                    className="block w-full cursor-zoom-in text-left"
                                                    aria-label={tr('Perbesar foto: {0}', item.title)}
                                                >
                                                    <div style={{ aspectRatio: item.image?.width && item.image.height ? `${item.image.width} / ${item.image.height}` : '4 / 5' }}>
                                                        <Img image={item.image} alt={item.image?.alt === item.title ? '' : undefined} sizes="(min-width: 1024px) 30vw, 48vw" className="transition-transform duration-[1.2s] ease-soft group-hover:scale-[1.04]" />
                                                    </div>
                                                    <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-plum-950/80 via-plum-950/30 to-transparent p-3 pt-12 text-stone-50 sm:p-5 sm:pt-16 transition-opacity duration-500 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                                                        <span>
                                                            <span className="hidden text-xs tracking-[0.14em] text-gold-300 uppercase sm:block">{item.category}</span>
                                                            <span className="block font-display text-[0.95rem] leading-tight sm:mt-1 sm:text-xl">{item.title}</span>
                                                            {(item.location || item.year) && (
                                                                <span className="mt-0.5 hidden text-sm text-stone-300 sm:block">{[item.location, item.year].filter(Boolean).join(' · ')}</span>
                                                            )}
                                                        </span>
                                                        <span className="glass-dark hidden size-10 shrink-0 place-items-center rounded-full transition-transform duration-500 ease-soft group-hover:scale-110 sm:grid">
                                                            <Expand className="size-4" aria-hidden />
                                                        </span>
                                                    </figcaption>
                                                </button>
                                            </m.figure>
                                        );
                                    })}
                                </AnimatePresence>
                            </div>
                        ))}
                    </div>
                </LayoutGroup>
            </div>

            {openIndex !== null && (
                <Suspense fallback={null}>
                    <Lightbox
                        items={filtered}
                        index={openIndex}
                        onIndexChange={setOpenIndex}
                        onClose={() => {
                            setOpenIndex(null);
                            requestAnimationFrame(() => lastTrigger.current?.focus());
                        }}
                    />
                </Suspense>
            )}
        </section>
    );
}
