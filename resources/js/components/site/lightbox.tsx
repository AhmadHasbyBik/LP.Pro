import { AnimatePresence, m } from 'framer-motion';
import type { PanInfo } from 'framer-motion';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useScrollLock } from '@/hooks/use-scroll-lock';
import { tr } from '@/lib/i18n';
import { cn, EASE } from '@/lib/utils';
import type { PortfolioItem } from '@/types';

type Props = {
    items: PortfolioItem[];
    index: number;
    onIndexChange: (index: number) => void;
    onClose: () => void;
};

const pad = (n: number) => String(n).padStart(2, '0');

export default function Lightbox({
    items,
    index,
    onIndexChange,
    onClose,
}: Props) {
    const [direction, setDirection] = useState(0);
    const closeRef = useRef<HTMLButtonElement>(null);
    const dialogRef = useRef<HTMLDivElement>(null);
    const thumbsRef = useRef<HTMLDivElement>(null);
    const item = items[index];
    useScrollLock(true);

    const goTo = useCallback(
        (next: number) => {
            setDirection(next > index ? 1 : -1);
            onIndexChange((next + items.length) % items.length);
        },
        [index, items.length, onIndexChange],
    );
    const go = useCallback(
        (delta: number) => goTo(index + delta),
        [goTo, index],
    );

    // Fokus awal ke tombol tutup yang terlihat (HP: di atas, desktop: di panel info)
    useEffect(() => {
        const visible = [
            ...(dialogRef.current?.querySelectorAll<HTMLElement>(
                '[data-close]',
            ) ?? []),
        ].find((el) => el.offsetParent !== null);
        (visible ?? closeRef.current)?.focus();
    }, []);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
            else if (e.key === 'ArrowRight') go(1);
            else if (e.key === 'ArrowLeft') go(-1);
            else if (e.key === 'Tab' && dialogRef.current) {
                // Jebak fokus di dalam lightbox
                const focusable = [
                    ...dialogRef.current.querySelectorAll<HTMLElement>(
                        'button',
                    ),
                ].filter((el) => el.offsetParent !== null);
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
        [
            items[(index + 1) % items.length],
            items[(index - 1 + items.length) % items.length],
        ].forEach((it) => {
            if (it?.image) {
                const img = new Image();
                img.srcset = it.image.srcset ?? '';
                img.sizes = '80vw';
                img.src = it.image.src;
            }
        });
    }, [index, items]);

    // Thumbnail aktif selalu terlihat
    useEffect(() => {
        const el = thumbsRef.current?.children[index] as
            | HTMLElement
            | undefined;
        el?.scrollIntoView({
            block: 'nearest',
            inline: 'center',
            behavior: 'smooth',
        });
    }, [index]);

    const onDragEnd = (_: unknown, info: PanInfo) => {
        if (info.offset.x < -80 || info.velocity.x < -400) go(1);
        else if (info.offset.x > 80 || info.velocity.x > 400) go(-1);
    };

    if (!item) return null;
    const meta = [item.location, item.year].filter(Boolean).join(' · ');

    return (
        <m.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={tr('Galeri: {0}', item.title)}
            className="fixed inset-0 z-[70] flex flex-col bg-ink-950 text-stone-50 lg:grid lg:grid-cols-[1fr_22rem]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
        >
            {/* Area foto */}
            <div className="relative flex min-h-0 flex-1 flex-col">
                <div className="flex items-center justify-between px-5 py-4 sm:px-8 lg:py-6">
                    <p
                        className="font-display text-lg tabular-nums"
                        aria-live="polite"
                    >
                        {pad(index + 1)}{' '}
                        <span className="text-stone-500">
                            / {pad(items.length)}
                        </span>
                    </p>
                    <button
                        ref={closeRef}
                        data-close
                        type="button"
                        onClick={onClose}
                        aria-label={tr('Tutup galeri (Esc)')}
                        className="grid size-11 place-items-center rounded-full border border-stone-50/20 transition-colors hover:bg-stone-50 hover:text-ink-950 lg:hidden"
                    >
                        <X className="size-5" aria-hidden />
                    </button>
                </div>

                <div
                    className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-4 sm:px-20"
                    onClick={(e) => e.target === e.currentTarget && onClose()}
                >
                    <AnimatePresence
                        initial={false}
                        custom={direction}
                        mode="popLayout"
                    >
                        <m.img
                            key={item.id}
                            src={item.image?.src}
                            srcSet={item.image?.srcset ?? undefined}
                            sizes="(min-width: 1024px) 70vw, 95vw"
                            width={item.image?.width ?? undefined}
                            height={item.image?.height ?? undefined}
                            alt={item.image?.alt ?? item.title}
                            custom={direction}
                            variants={{
                                enter: (d: number) => ({
                                    clipPath:
                                        d >= 0
                                            ? 'inset(0% 0% 0% 100%)'
                                            : 'inset(0% 100% 0% 0%)',
                                    scale: 1.04,
                                }),
                                center: {
                                    clipPath: 'inset(0% 0% 0% 0%)',
                                    scale: 1,
                                    opacity: 1,
                                },
                                exit: (d: number) => ({
                                    opacity: 0,
                                    x: d >= 0 ? -60 : 60,
                                    transition: { duration: 0.5, ease: EASE },
                                }),
                            }}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{
                                duration: 0.75,
                                ease: [0.77, 0, 0.18, 1],
                            }}
                            drag="x"
                            dragConstraints={{ left: 0, right: 0 }}
                            dragElastic={0.6}
                            onDragEnd={onDragEnd}
                            className="max-h-full max-w-full cursor-grab touch-pan-y rounded-[2px] object-contain select-none active:cursor-grabbing"
                            draggable={false}
                        />
                    </AnimatePresence>

                    <button
                        type="button"
                        onClick={() => go(-1)}
                        aria-label={tr('Foto sebelumnya')}
                        className="absolute left-3 grid size-12 place-items-center rounded-full border border-stone-50/15 bg-ink-950/40 backdrop-blur transition-colors hover:bg-stone-50 hover:text-ink-950 sm:left-6"
                    >
                        <ArrowLeft className="size-5" aria-hidden />
                    </button>
                    <button
                        type="button"
                        onClick={() => go(1)}
                        aria-label={tr('Foto berikutnya')}
                        className="absolute right-3 grid size-12 place-items-center rounded-full border border-stone-50/15 bg-ink-950/40 backdrop-blur transition-colors hover:bg-stone-50 hover:text-ink-950 sm:right-6"
                    >
                        <ArrowRight className="size-5" aria-hidden />
                    </button>
                </div>

                {/* Keterangan di HP */}
                <div className="px-5 pt-5 text-center lg:hidden">
                    <p className="text-xs tracking-[0.14em] text-brass-300 uppercase">
                        {item.category}
                    </p>
                    <h2 className="mt-1 font-display text-2xl">{item.title}</h2>
                    {meta && (
                        <p className="mt-1 text-sm text-stone-400">{meta}</p>
                    )}
                </div>

                {/* Strip thumbnail */}
                <div
                    ref={thumbsRef}
                    className="scrollbar-none flex gap-2 overflow-x-auto px-5 py-5 sm:justify-center sm:px-8 lg:py-6"
                >
                    {items.map((it, i) => (
                        <button
                            key={it.id}
                            type="button"
                            onClick={() => goTo(i)}
                            aria-label={tr('Foto {0}: {1}', i + 1, it.title)}
                            aria-current={i === index ? 'true' : undefined}
                            className={cn(
                                'relative h-14 w-16 shrink-0 overflow-hidden rounded-[2px] transition-[opacity,outline-color] duration-300 sm:h-16 sm:w-20',
                                i === index
                                    ? 'opacity-100 outline outline-1 outline-offset-2 outline-brass-300'
                                    : 'opacity-45 hover:opacity-80',
                            )}
                        >
                            {it.image && (
                                <img
                                    src={it.image.src}
                                    srcSet={it.image.srcset ?? undefined}
                                    sizes="80px"
                                    alt=""
                                    loading="lazy"
                                    className="size-full object-cover"
                                />
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Panel info (desktop) */}
            <aside className="relative hidden flex-col border-l border-stone-50/10 px-9 py-6 lg:flex">
                <div className="flex justify-end">
                    <button
                        data-close
                        type="button"
                        onClick={onClose}
                        aria-label={tr('Tutup galeri (Esc)')}
                        className="grid size-11 place-items-center rounded-full border border-stone-50/20 transition-colors hover:bg-stone-50 hover:text-ink-950"
                    >
                        <X className="size-5" aria-hidden />
                    </button>
                </div>
                <AnimatePresence mode="wait" initial={false}>
                    <m.div
                        key={item.id}
                        className="mt-auto"
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.35, ease: EASE }}
                    >
                        <p
                            aria-hidden
                            className="font-display text-[5.5rem] leading-none font-light tracking-[-0.05em] text-stone-50/15 tabular-nums"
                        >
                            {pad(index + 1)}
                        </p>
                        <p className="mt-6 text-xs font-semibold tracking-[0.18em] text-brass-300 uppercase">
                            {item.category}
                        </p>
                        <h2 className="mt-3 font-display text-[2rem] leading-[1.1] tracking-[-0.02em]">
                            {item.title}
                        </h2>
                        {item.description && (
                            <p className="mt-4 leading-relaxed text-stone-300">
                                {item.description}
                            </p>
                        )}
                        <dl className="mt-8 grid grid-cols-2 border-t border-stone-50/10 pt-5 text-sm">
                            {item.location && (
                                <div>
                                    <dt className="text-[0.68rem] tracking-[0.18em] text-stone-500 uppercase">
                                        {tr('Lokasi')}
                                    </dt>
                                    <dd className="mt-1 text-stone-200">
                                        {item.location}
                                    </dd>
                                </div>
                            )}
                            {item.year && (
                                <div>
                                    <dt className="text-[0.68rem] tracking-[0.18em] text-stone-500 uppercase">
                                        {tr('Tahun')}
                                    </dt>
                                    <dd className="mt-1 text-stone-200">
                                        {item.year}
                                    </dd>
                                </div>
                            )}
                        </dl>
                    </m.div>
                </AnimatePresence>
                <p className="mt-10 border-t border-stone-50/10 pt-5 text-xs text-stone-400">
                    {tr('Gunakan ← → untuk berpindah, Esc untuk menutup')}
                </p>
            </aside>
        </m.div>
    );
}
