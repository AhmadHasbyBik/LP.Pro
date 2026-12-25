import { animate, m, useMotionValue, useReducedMotion } from 'framer-motion';
import type { PanInfo } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from 'react';
import { bagian, LOKAL, tr } from '@/lib/i18n';
import { cn, EASE, initials } from '@/lib/utils';
import type { Site, Testimonial } from '@/types';
import { Img, Reveal, SectionLabel, Stars, WordReveal } from './primitives';

const AUTOPLAY_MS = 6500;

export function Testimonials({
    items,
    site,
}: {
    items: Testimonial[];
    site: Site;
}) {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const [step, setStep] = useState(0);
    const [perView, setPerView] = useState(1);
    const trackRef = useRef<HTMLDivElement>(null);
    const x = useMotionValue(0);
    const reduce = useReducedMotion();
    const maxIndex = Math.max(0, items.length - perView);

    // Ukur lebar kartu + jarak untuk perpindahan
    useLayoutEffect(() => {
        const measure = () => {
            const track = trackRef.current;
            const first = track?.children[0] as HTMLElement | undefined;
            const second = track?.children[1] as HTMLElement | undefined;
            if (!track || !first) return;
            const s = second
                ? second.offsetLeft - first.offsetLeft
                : first.offsetWidth;
            setStep(s);
            setPerView(
                Math.max(
                    1,
                    Math.round((track.parentElement?.clientWidth ?? s) / s),
                ),
            );
        };
        measure();
        window.addEventListener('resize', measure);
        return () => window.removeEventListener('resize', measure);
    }, [items.length]);

    useEffect(() => {
        const controls = animate(x, -index * step, {
            duration: reduce ? 0 : 0.7,
            ease: EASE,
        });
        return () => controls.stop();
    }, [index, step, x, reduce]);

    useEffect(() => {
        if (index > maxIndex) setIndex(maxIndex);
    }, [index, maxIndex]);

    const go = useCallback(
        (delta: number) =>
            setIndex((i) =>
                i + delta > maxIndex ? 0 : i + delta < 0 ? maxIndex : i + delta,
            ),
        [maxIndex],
    );

    // Autoplay; berhenti saat hover/fokus/drag atau tab tidak aktif
    useEffect(() => {
        if (paused || reduce || maxIndex === 0) return;
        const id = window.setInterval(() => {
            if (document.visibilityState === 'visible') go(1);
        }, AUTOPLAY_MS);
        return () => window.clearInterval(id);
    }, [paused, reduce, go, maxIndex]);

    const onDragEnd = (_: unknown, info: PanInfo) => {
        const moved = Math.round(-info.offset.x / Math.max(step, 1));
        const flick =
            info.velocity.x < -500 ? 1 : info.velocity.x > 500 ? -1 : 0;
        const delta = moved !== 0 ? moved : flick;
        const next = Math.min(maxIndex, Math.max(0, index + delta));
        if (next === index)
            animate(x, -index * step, { duration: 0.5, ease: EASE });
        setIndex(next);
        setPaused(false);
    };

    if (!items.length) return null;

    return (
        <section
            id={bagian('testimoni')}
            aria-labelledby="testimoni-title"
            className="relative overflow-hidden bg-stone-100 section-y"
        >
            <div className="container-x">
                <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
                    <div className="lg:col-span-7">
                        <SectionLabel index="05">{tr('Testimoni')}</SectionLabel>
                        <WordReveal
                            id="testimoni-title"
                            text={tr('Cerita dari mereka yang sudah pulang ke ruang barunya.')}
                            highlight={tr('pulang')}
                            className="mt-6 font-display text-display-md text-stone-900"
                        />
                    </div>
                    <Reveal
                        className="flex items-end justify-between gap-6 lg:col-span-5 lg:justify-end"
                        delay={0.1}
                    >
                        {site.rating && (
                            <div className="lg:mr-auto lg:ml-12">
                                <p className="font-display text-5xl leading-none tracking-tight text-stone-900">
                                    {site.rating.value.toLocaleString(LOKAL)}
                                </p>
                                <Stars
                                    value={site.rating.value}
                                    className="mt-2"
                                />
                                {site.rating.count && (
                                    <p className="mt-1 text-sm text-stone-500">
                                        {site.rating.count}{' '}{tr('ulasan Google')}
                                    </p>
                                )}
                            </div>
                        )}
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => go(-1)}
                                aria-label={tr('Testimoni sebelumnya')}
                                className="grid size-12 place-items-center rounded-full border border-stone-300 text-stone-900 transition-colors hover:border-ink-900 hover:bg-ink-900 hover:text-stone-50"
                            >
                                <ArrowLeft className="size-5" aria-hidden />
                            </button>
                            <button
                                type="button"
                                onClick={() => go(1)}
                                aria-label={tr('Testimoni berikutnya')}
                                className="grid size-12 place-items-center rounded-full border border-stone-300 text-stone-900 transition-colors hover:border-ink-900 hover:bg-ink-900 hover:text-stone-50"
                            >
                                <ArrowRight className="size-5" aria-hidden />
                            </button>
                        </div>
                    </Reveal>
                </div>

                <div
                    className="mt-14 [clip-path:inset(-4rem_-100vw_-4rem_0)] lg:mt-16"
                    role="region"
                    aria-roledescription="carousel"
                    aria-label={tr('Testimoni klien')}
                    onPointerEnter={() => setPaused(true)}
                    onPointerLeave={() => setPaused(false)}
                    onFocusCapture={() => setPaused(true)}
                    onBlurCapture={() => setPaused(false)}
                >
                    <m.div
                        ref={trackRef}
                        style={{ x }}
                        drag="x"
                        dragConstraints={{ left: -maxIndex * step, right: 0 }}
                        dragElastic={0.12}
                        onDragStart={() => setPaused(true)}
                        onDragEnd={onDragEnd}
                        className="flex cursor-grab touch-pan-y gap-5 active:cursor-grabbing"
                    >
                        {items.map((t, i) => (
                            <article
                                key={t.id}
                                aria-roledescription="slide"
                                aria-label={tr('{0} dari {1}', i + 1, items.length)}
                                aria-hidden={
                                    i < index || i >= index + perView
                                        ? true
                                        : undefined
                                }
                                className={cn(
                                    'flex w-[86%] shrink-0 flex-col rounded-[2px] p-8 transition-opacity duration-700 select-none sm:w-[calc(50%-0.625rem)] sm:p-10 lg:w-[calc(33.333%-0.84rem)]',
                                    (i < index || i >= index + perView) &&
                                        'opacity-80',
                                    i % 3 === 1
                                        ? 'bg-ink-900 text-stone-50'
                                        : 'bg-stone-50 ring-1 ring-stone-200',
                                )}
                            >
                                <span
                                    aria-hidden
                                    className={cn(
                                        'font-display text-7xl leading-[0.6]',
                                        i % 3 === 1
                                            ? 'text-brass-400'
                                            : 'text-clay-300',
                                    )}
                                >
                                    “
                                </span>
                                <blockquote
                                    className={cn(
                                        'mt-4 font-display text-[1.3rem] leading-snug',
                                        i % 3 === 1
                                            ? 'text-stone-50'
                                            : 'text-stone-900',
                                    )}
                                >
                                    {t.quote}
                                </blockquote>
                                <footer
                                    className={cn(
                                        'mt-auto flex items-center gap-4 border-t pt-6',
                                        i % 3 === 1
                                            ? 'border-stone-50/15'
                                            : 'border-stone-200',
                                    )}
                                >
                                    <span
                                        className={cn(
                                            'grid size-12 shrink-0 place-items-center overflow-hidden rounded-full text-sm font-semibold',
                                            i % 3 === 1
                                                ? 'bg-brass-400 text-ink-950'
                                                : 'bg-clay-100 text-clay-700',
                                        )}
                                    >
                                        {t.avatar ? (
                                            <Img
                                                image={t.avatar}
                                                sizes="48px"
                                                alt=""
                                            />
                                        ) : (
                                            initials(t.name)
                                        )}
                                    </span>
                                    <span className="min-w-0">
                                        <cite className="block font-semibold not-italic">
                                            {t.name}
                                        </cite>
                                        <span
                                            className={cn(
                                                'block truncate text-sm',
                                                i % 3 === 1
                                                    ? 'text-stone-300'
                                                    : 'text-stone-500',
                                            )}
                                        >
                                            {t.role}
                                        </span>
                                    </span>
                                    <Stars
                                        value={t.rating}
                                        className="ml-auto hidden shrink-0 sm:inline-flex"
                                    />
                                </footer>
                                <div className="mt-6 min-h-6">
                                    {t.project && (
                                        <p
                                            className={cn(
                                                'text-xs tracking-[0.12em] uppercase',
                                                i % 3 === 1
                                                    ? 'text-brass-300'
                                                    : 'text-stone-500',
                                            )}
                                        >
                                            {tr('Proyek:')}{' '}{t.project}
                                        </p>
                                    )}
                                </div>
                            </article>
                        ))}
                    </m.div>

                    {maxIndex > 0 && (
                        <div
                            className="mt-10 flex items-center gap-2"
                            aria-hidden
                        >
                            {Array.from({ length: maxIndex + 1 }, (_, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    tabIndex={-1}
                                    onClick={() => setIndex(i)}
                                    className="group py-2"
                                >
                                    <span
                                        className={cn(
                                            'block h-[3px] rounded-full transition-all duration-500',
                                            i === index
                                                ? 'w-10 bg-clay-500'
                                                : 'w-5 bg-stone-300 group-hover:bg-stone-400',
                                        )}
                                    />
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
