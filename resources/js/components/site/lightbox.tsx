import { AnimatePresence, m } from 'framer-motion';
import type { PanInfo } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useScrollLock } from '@/hooks/use-scroll-lock';
import { tr } from '@/lib/i18n';
import { EASE } from '@/lib/utils';
import type { PortfolioItem } from '@/types';

type Props = {
    items: PortfolioItem[];
    index: number;
    onIndexChange: (index: number) => void;
    onClose: () => void;
};

export default function Lightbox({ items, index, onIndexChange, onClose }: Props) {
    const [direction, setDirection] = useState(0);
    const closeRef = useRef<HTMLButtonElement>(null);
    const dialogRef = useRef<HTMLDivElement>(null);
    const item = items[index];
    useScrollLock(true);

    const go = useCallback(
        (delta: number) => {
            setDirection(delta);
            onIndexChange((index + delta + items.length) % items.length);
        },
        [index, items.length, onIndexChange],
    );

    useEffect(() => {
        closeRef.current?.focus();
    }, []);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
            else if (e.key === 'ArrowRight') go(1);
            else if (e.key === 'ArrowLeft') go(-1);
            else if (e.key === 'Tab' && dialogRef.current) {
                // Jebak fokus di dalam lightbox
                const focusable = dialogRef.current.querySelectorAll<HTMLElement>('button');
                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [go, onClose]);

    // Pra-muat gambar sebelah agar navigasi terasa instan
    useEffect(() => {
        [items[(index + 1) % items.length], items[(index - 1 + items.length) % items.length]].forEach((it) => {
            if (it?.image) {
                const img = new Image();
                img.srcset = it.image.srcset ?? '';
                img.sizes = '90vw';
                img.src = it.image.src;
            }
        });
    }, [index, items]);

    const onDragEnd = (_: unknown, info: PanInfo) => {
        if (info.offset.x < -80 || info.velocity.x < -400) go(1);
        else if (info.offset.x > 80 || info.velocity.x > 400) go(-1);
    };

    if (!item) return null;

    return (
        <m.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={tr('Galeri: {0}', item.title)}
            className="fixed inset-0 z-[70] flex flex-col bg-night-950/95 text-stone-50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            <div className="flex items-center justify-between px-5 py-4 sm:px-8">
                <p className="text-sm tabular-nums text-stone-300" aria-live="polite">
                    {index + 1} / {items.length}
                </p>
                <button ref={closeRef} type="button" onClick={onClose} aria-label={tr('Tutup galeri (Esc)')} className="grid size-11 place-items-center rounded-xl border border-stone-50/20 transition-colors hover:bg-stone-50/10">
                    <X className="size-5" aria-hidden />
                </button>
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20" onClick={(e) => e.target === e.currentTarget && onClose()}>
                <AnimatePresence initial={false} custom={direction} mode="popLayout">
                    <m.img
                        key={item.id}
                        src={item.image?.src}
                        srcSet={item.image?.srcset ?? undefined}
                        sizes="(min-width: 640px) 85vw, 95vw"
                        width={item.image?.width ?? undefined}
                        height={item.image?.height ?? undefined}
                        alt={item.image?.alt ?? item.title}
                        custom={direction}
                        variants={{
                            enter: (d: number) => ({ x: d >= 0 ? 80 : -80, opacity: 0 }),
                            center: { x: 0, opacity: 1 },
                            exit: (d: number) => ({ x: d >= 0 ? -80 : 80, opacity: 0 }),
                        }}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ duration: 0.45, ease: EASE }}
                        drag="x"
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.6}
                        onDragEnd={onDragEnd}
                        className="max-h-full max-w-full cursor-grab touch-pan-y rounded-xl object-contain select-none active:cursor-grabbing"
                        draggable={false}
                    />
                </AnimatePresence>

                <button type="button" onClick={() => go(-1)} aria-label={tr('Foto sebelumnya')} className="absolute left-3 grid size-12 place-items-center rounded-xl bg-stone-50/10 backdrop-blur transition-colors hover:bg-stone-50/20 sm:left-6">
                    <ChevronLeft className="size-6" aria-hidden />
                </button>
                <button type="button" onClick={() => go(1)} aria-label={tr('Foto berikutnya')} className="absolute right-3 grid size-12 place-items-center rounded-xl bg-stone-50/10 backdrop-blur transition-colors hover:bg-stone-50/20 sm:right-6">
                    <ChevronRight className="size-6" aria-hidden />
                </button>
            </div>

            <div className="px-5 py-5 text-center sm:px-8">
                <p className="text-xs font-semibold tracking-[0.14em] text-sun-300 uppercase">{item.category}</p>
                <h2 className="mt-1 text-2xl font-bold tracking-[-0.03em]">{item.title}</h2>
                {(item.location || item.year) && <p className="mt-1 text-sm text-stone-400">{[item.location, item.year].filter(Boolean).join(' · ')}</p>}
                {items.length > 1 && (
                    <ul className="scrollbar-none mx-auto mt-4 flex max-w-full gap-2 overflow-x-auto px-1 py-1 sm:justify-center" aria-label={tr('Pilih foto')}>
                        {items.map((it, i) => (
                            <li key={it.id} className="shrink-0">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setDirection(i > index ? 1 : -1);
                                        onIndexChange(i);
                                    }}
                                    aria-label={tr('Foto {0}: {1}', i + 1, it.title)}
                                    aria-current={i === index ? 'true' : undefined}
                                    className={`block h-12 w-16 overflow-hidden rounded-lg ring-2 transition-[opacity,box-shadow] duration-300 sm:h-14 sm:w-20 ${i === index ? 'opacity-100 ring-sun-400' : 'opacity-50 ring-transparent hover:opacity-90'}`}
                                >
                                    {it.image && <img src={it.image.src} srcSet={it.image.srcset ?? undefined} sizes="80px" alt="" loading="lazy" className="h-full w-full object-cover" />}
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
                <p className="mt-3 hidden text-xs text-stone-500 sm:block">{tr('Gunakan ← → untuk berpindah, Esc untuk menutup')}</p>
            </div>
        </m.div>
    );
}
