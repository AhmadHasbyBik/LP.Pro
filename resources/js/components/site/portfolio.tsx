import {
    AnimatePresence,
    m,
    useMotionValue,
    useReducedMotion,
    useSpring,
} from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { bagian, tr } from '@/lib/i18n';
import { cn, EASE } from '@/lib/utils';
import type { PortfolioItem } from '@/types';
import { CropMarks, Img, Reveal, SectionLabel, WordReveal } from './primitives';

// Lightbox baru dimuat saat dibutuhkan (code-splitting).
const Lightbox = lazy(() => import('./lightbox'));

/*
 * Grid editorial asimetris. Setiap baris memakai pola kolom (dari 12) dan rasio
 * yang dipilih agar tinggi foto dalam satu baris sama; baris sisa diratakan.
 */
type Slot = { span: number; ratio: string; offset?: boolean };
const TRIO: Slot[] = [
    { span: 4, ratio: '1 / 1' },
    { span: 4, ratio: '1 / 1' },
    { span: 4, ratio: '1 / 1' },
];
const ROWS: Slot[][] = [
    [
        { span: 7, ratio: '16 / 10' },
        { span: 5, ratio: '4 / 3', offset: true },
    ],
    TRIO,
    [
        { span: 5, ratio: '4 / 3', offset: true },
        { span: 7, ratio: '16 / 10' },
    ],
    TRIO,
];
/** Jumlah karya yang tampil sebelum tombol "Tampilkan semua". */
const INITIAL = 7;
const REMAINDER: Record<number, Slot[]> = {
    1: [{ span: 12, ratio: '21 / 9' }],
    2: [
        { span: 6, ratio: '4 / 3' },
        { span: 6, ratio: '4 / 3' },
    ],
    3: TRIO,
};
const SPAN: Record<number, string> = {
    4: 'lg:col-span-4',
    5: 'lg:col-span-5',
    6: 'lg:col-span-6',
    7: 'lg:col-span-7',
    8: 'lg:col-span-8',
    12: 'lg:col-span-12',
};

type Placed = { item: PortfolioItem; slot: Slot; wideMobile: boolean };

function layout(items: PortfolioItem[]): Placed[] {
    const placed: Placed[] = [];
    let i = 0;
    let r = 0;
    while (i < items.length) {
        const left = items.length - i;
        let row = ROWS[r % ROWS.length];
        if (left < row.length) row = REMAINDER[left] ?? row.slice(0, left);
        for (const slot of row) {
            placed.push({ item: items[i], slot, wideMobile: false });
            i++;
        }
        r++;
    }
    // HP: pola 1 lebar + 4 setengah; foto terakhir yang sendirian dibuat lebar.
    placed.forEach((p, k) => (p.wideMobile = k % 5 === 0));
    const halves = placed.filter((p) => !p.wideMobile).length;
    if (halves % 2 === 1) placed[placed.length - 1].wideMobile = true;
    return placed;
}

export function Portfolio({
    items,
    categories,
}: {
    items: PortfolioItem[];
    categories: string[];
}) {
    const [filter, setFilter] = useState<string>(tr('Semua'));
    const [openIndex, setOpenIndex] = useState<number | null>(null);
    const [showAll, setShowAll] = useState(false);
    const lastTrigger = useRef<HTMLButtonElement | null>(null);
    const reduce = useReducedMotion();

    // Kursor "Lihat" yang mengikuti mouse (hanya perangkat dengan pointer presisi)
    const cx = useMotionValue(-200);
    const cy = useMotionValue(-200);
    const sx = useSpring(cx, { stiffness: 420, damping: 38, mass: 0.5 });
    const sy = useSpring(cy, { stiffness: 420, damping: 38, mass: 0.5 });
    const [hovering, setHovering] = useState(false);

    const filtered = useMemo(
        () =>
            filter === tr('Semua')
                ? items
                : items.filter((i) => i.category === filter),
        [items, filter],
    );
    const placed = useMemo(
        () => layout(showAll ? filtered : filtered.slice(0, INITIAL)),
        [filtered, showAll],
    );

    if (!items.length) return null;
    const tabs = [tr('Semua'), ...categories];

    return (
        <section
            id={bagian('portofolio')}
            aria-labelledby="portofolio-title"
            className="relative bg-stone-50 section-y"
        >
            <div className="container-x">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
                    <div className="min-w-0 lg:col-span-6">
                        <SectionLabel index="04">{tr('Portofolio')}</SectionLabel>
                        <WordReveal
                            id="portofolio-title"
                            text={tr('Karya yang sudah ditinggali, bukan sekadar dipotret.')}
                            highlight={tr('ditinggali,')}
                            className="mt-6 font-display text-display-md text-stone-900"
                        />
                    </div>
                    <Reveal
                        className="min-w-0 lg:col-span-6 lg:flex lg:justify-end"
                        delay={0.1}
                    >
                        <div
                            role="group"
                            aria-label={tr('Filter kategori')}
                            className="-mx-5 scrollbar-none flex gap-6 overflow-x-auto border-b border-stone-300 px-5 sm:mx-0 sm:px-0 lg:gap-7"
                        >
                            {tabs.map((tab) => {
                                const active = filter === tab;
                                const count =
                                    tab === tr('Semua')
                                        ? items.length
                                        : items.filter(
                                              (i) => i.category === tab,
                                          ).length;
                                return (
                                    <button
                                        key={tab}
                                        type="button"
                                        onClick={() => {
                                            setFilter(tab);
                                            setShowAll(false);
                                        }}
                                        aria-pressed={active}
                                        className={cn(
                                            'relative shrink-0 pt-2 pb-3.5 text-[0.95rem] font-medium transition-colors duration-300',
                                            active
                                                ? 'text-stone-900'
                                                : 'text-stone-500 hover:text-stone-900',
                                        )}
                                    >
                                        {tab}
                                        <sup
                                            className={cn(
                                                'ml-1 font-display text-[0.7rem] italic',
                                                active
                                                    ? 'text-clay-500'
                                                    : 'text-stone-400',
                                            )}
                                        >
                                            {String(count).padStart(2, '0')}
                                        </sup>
                                        {active && (
                                            <m.span
                                                layoutId="filter-garis"
                                                className="absolute inset-x-0 -bottom-px h-[2px] bg-clay-500"
                                                transition={{
                                                    type: 'spring',
                                                    stiffness: 380,
                                                    damping: 34,
                                                }}
                                            />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </Reveal>
                </div>

                <p className="sr-only" aria-live="polite">
                    {tr('Menampilkan')}{' '}{filtered.length}{' '}{tr('karya')}
                    {filter !== tr('Semua') ? tr(' kategori {0}', filter) : ''}.
                </p>

                <AnimatePresence mode="wait" initial={false}>
                    <m.ul
                        key={filter}
                        initial={{ opacity: 1 }}
                        exit={{ opacity: 0, transition: { duration: 0.25 } }}
                        className="mt-12 grid grid-cols-2 items-start gap-x-3 gap-y-8 sm:gap-x-5 lg:mt-20 lg:grid-cols-12 lg:gap-x-6 lg:gap-y-16"
                        onPointerMove={(e) => {
                            if (e.pointerType !== 'mouse') return;
                            cx.set(e.clientX);
                            cy.set(e.clientY);
                        }}
                    >
                        {placed.map(({ item, slot, wideMobile }, index) => (
                            <li
                                key={item.id}
                                className={cn(
                                    wideMobile ? 'col-span-2' : 'col-span-1',
                                    SPAN[slot.span],
                                    slot.offset && 'lg:mt-16',
                                )}
                            >
                                <figure className="group">
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            lastTrigger.current =
                                                e.currentTarget;
                                            setOpenIndex(index);
                                        }}
                                        onPointerEnter={(e) =>
                                            e.pointerType === 'mouse' &&
                                            setHovering(true)
                                        }
                                        onPointerLeave={() =>
                                            setHovering(false)
                                        }
                                        className="relative block w-full text-left [@media(pointer:fine)]:cursor-none"
                                        aria-label={tr('Perbesar foto: {0}', item.title)}
                                    >
                                        <CropMarks className="-inset-2.5 text-clay-500 opacity-0 transition-[opacity,inset] duration-500 ease-soft group-focus-within:opacity-100 group-hover:-inset-3.5 group-hover:opacity-100" />
                                        <m.div
                                            className="relative overflow-hidden rounded-[2px] bg-stone-200"
                                            initial={{
                                                clipPath:
                                                    'inset(0% 0% 100% 0%)',
                                            }}
                                            whileInView={{
                                                clipPath: 'inset(0% 0% 0% 0%)',
                                            }}
                                            viewport={{
                                                once: true,
                                                margin: '0px 0px -8% 0px',
                                            }}
                                            transition={{
                                                duration: 1.1,
                                                ease: [0.77, 0, 0.18, 1],
                                                delay: (index % 3) * 0.08,
                                            }}
                                        >
                                            <div
                                                className="relative aspect-[var(--rm)] lg:aspect-[var(--r)]"
                                                style={{
                                                    ['--rm' as string]:
                                                        wideMobile
                                                            ? '3 / 2'
                                                            : '4 / 5',
                                                    ['--r' as string]:
                                                        slot.ratio,
                                                }}
                                            >
                                                <m.div
                                                    className="absolute inset-0"
                                                    initial={{ scale: 1.18 }}
                                                    whileInView={{ scale: 1 }}
                                                    viewport={{
                                                        once: true,
                                                        margin: '0px 0px -8% 0px',
                                                    }}
                                                    transition={{
                                                        duration: 1.6,
                                                        ease: EASE,
                                                        delay:
                                                            (index % 3) * 0.08,
                                                    }}
                                                >
                                                    <Img
                                                        image={item.image}
                                                        alt={
                                                            item.image?.alt ===
                                                            item.title
                                                                ? ''
                                                                : undefined
                                                        }
                                                        sizes={`(min-width: 1024px) ${Math.round((slot.span / 12) * 92)}vw, ${wideMobile ? 92 : 46}vw`}
                                                        className="transition-transform duration-[1.2s] ease-soft group-hover:scale-[1.05]"
                                                    />
                                                </m.div>
                                            </div>
                                            <span
                                                aria-hidden
                                                className="absolute inset-0 bg-ink-950/0 transition-colors duration-500 group-hover:bg-ink-950/15"
                                            />
                                            {/* label sudut: kategori */}
                                            <span className="absolute top-3 left-3 bg-stone-50/90 px-2 py-1 text-[0.62rem] font-semibold tracking-[0.16em] text-stone-800 uppercase backdrop-blur-sm sm:top-4 sm:left-4 sm:px-2.5 sm:text-[0.68rem]">
                                                {item.category}
                                            </span>
                                        </m.div>
                                    </button>
                                    <figcaption className="mt-4 grid grid-cols-[auto_1fr] items-baseline gap-x-3 sm:mt-5 sm:gap-x-4">
                                        <span className="font-display text-sm text-clay-500 italic">
                                            {String(index + 1).padStart(2, '0')}
                                        </span>
                                        <span className="min-w-0">
                                            <span className="relative inline-block font-display text-[1.02rem] leading-tight text-stone-900 sm:text-[1.35rem]">
                                                {item.title}
                                                <span
                                                    aria-hidden
                                                    className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-clay-500 transition-transform duration-500 ease-soft group-hover:scale-x-100"
                                                />
                                            </span>
                                            {(item.location || item.year) && (
                                                <span className="mt-1 block text-xs text-stone-500 sm:text-sm">
                                                    {[item.location, item.year]
                                                        .filter(Boolean)
                                                        .join(' · ')}
                                                </span>
                                            )}
                                        </span>
                                    </figcaption>
                                </figure>
                            </li>
                        ))}
                    </m.ul>
                </AnimatePresence>

                {filtered.length > placed.length && (
                    <div className="mt-14 flex items-center gap-6 lg:mt-20">
                        <span
                            aria-hidden
                            className="h-px flex-1 bg-stone-300"
                        />
                        <button
                            type="button"
                            onClick={() => setShowAll(true)}
                            className="group inline-flex items-center gap-3 rounded-full border border-stone-900 py-2.5 pr-2.5 pl-6 font-medium text-stone-900 transition-colors duration-300 hover:bg-ink-900 hover:text-stone-50"
                        >
                            {tr('Tampilkan semua karya')}
                            <span className="grid size-8 place-items-center rounded-full bg-ink-900 font-display text-xs text-stone-50 italic transition-colors group-hover:bg-clay-500">
                                {String(filtered.length).padStart(2, '0')}
                            </span>
                        </button>
                        <span
                            aria-hidden
                            className="h-px flex-1 bg-stone-300"
                        />
                    </div>
                )}
            </div>

            {/* Kursor "Lihat" */}
            {!reduce && (
                <m.div
                    aria-hidden
                    className="pointer-events-none fixed top-0 left-0 z-[60] hidden [@media(pointer:fine)]:block"
                    style={{ x: sx, y: sy }}
                >
                    <m.div
                        className="grid size-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-clay-500 text-sm font-medium text-stone-50 shadow-[0_20px_40px_-18px_rgb(58_24_14/0.7)]"
                        initial={false}
                        animate={{
                            scale: hovering ? 1 : 0,
                            opacity: hovering ? 1 : 0,
                        }}
                        transition={{ duration: 0.35, ease: EASE }}
                    >
                        <span className="flex items-center gap-1">
                            {tr('Lihat')}{' '}<ArrowUpRight className="size-3.5" />
                        </span>
                    </m.div>
                </m.div>
            )}

            {openIndex !== null && (
                <Suspense fallback={null}>
                    <Lightbox
                        items={filtered}
                        index={openIndex}
                        onIndexChange={setOpenIndex}
                        onClose={() => {
                            setOpenIndex(null);
                            setHovering(false);
                            requestAnimationFrame(() =>
                                lastTrigger.current?.focus(),
                            );
                        }}
                    />
                </Suspense>
            )}
        </section>
    );
}
