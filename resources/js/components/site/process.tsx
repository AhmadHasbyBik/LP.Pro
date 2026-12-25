import {
    AnimatePresence,
    m,
    useMotionValueEvent,
    useScroll,
    useSpring,
} from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { bagian, tr } from '@/lib/i18n';
import { cn, EASE } from '@/lib/utils';
import type { ProcessStep } from '@/types';
import { Reveal, SectionLabel, WordReveal } from './primitives';

const ANGKA = [
    tr('Nol'),
    tr('Satu'),
    tr('Dua'),
    tr('Tiga'),
    tr('Empat'),
    tr('Lima'),
    tr('Enam'),
    tr('Tujuh'),
    tr('Delapan'),
    tr('Sembilan'),
    tr('Sepuluh'),
];

export function Process({ steps }: { steps: ProcessStep[] }) {
    const listRef = useRef<HTMLOListElement>(null);
    const { scrollYProgress } = useScroll({
        target: listRef,
        offset: ['start 65%', 'end 55%'],
    });
    const scaleY = useSpring(scrollYProgress, {
        stiffness: 120,
        damping: 30,
        restDelta: 0.001,
    });
    const [active, setActive] = useState(0);

    // Tahap aktif mengikuti posisi gulir: garis konstruksi "sampai" di tahap mana
    useMotionValueEvent(scrollYProgress, 'change', (v) => {
        const next = Math.min(
            steps.length - 1,
            Math.max(0, Math.floor(v * steps.length * 0.999)),
        );
        setActive((prev) => (prev === next ? prev : next));
    });

    if (!steps.length) return null;
    const pad = (n: number) => String(n).padStart(2, '0');

    return (
        <section
            id={bagian('proses')}
            aria-labelledby="proses-title"
            className="relative overflow-hidden bg-stone-100 section-y"
        >
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 blueprint [mask-image:linear-gradient(to_right,transparent,#000_45%,#000)] opacity-60"
            />
            <div className="relative container-x grid gap-14 lg:grid-cols-12">
                <div className="lg:col-span-5">
                    <div className="lg:sticky lg:top-32">
                        <SectionLabel index="03">{tr('Proses kerja')}</SectionLabel>
                        <WordReveal
                            id="proses-title"
                            // Jumlah mengikuti data di admin (tambah/hapus langkah tidak membuat judul salah).
                            text={tr('{0} langkah yang jelas, tanpa kejutan di tengah jalan.', ANGKA[steps.length] ?? steps.length)}
                            highlight={tr('jelas,')}
                            className="mt-6 font-display text-display-md text-stone-900"
                        />
                        <Reveal delay={0.1}>
                            <p className="mt-6 max-w-md text-stone-600">
                                {tr('Anda selalu tahu proyek sedang di tahap mana, siapa yang mengerjakan, dan berapa biayanya. Setiap tahap baru dimulai setelah Anda setuju.')}
                            </p>
                            <a
                                href={`#${bagian('kontak')}`}
                                className="group relative mt-8 inline-flex items-center gap-2 pb-1 font-medium text-stone-900 transition-colors hover:text-clay-600"
                            >
                                {tr('Mulai dari langkah pertama')}
                                <ArrowUpRight
                                    className="size-4 transition-transform duration-300 group-hover:rotate-45"
                                    aria-hidden
                                />
                                <span
                                    aria-hidden
                                    className="absolute inset-x-0 bottom-0 h-px bg-stone-400"
                                />
                                <span
                                    aria-hidden
                                    className="absolute inset-x-0 bottom-0 h-px origin-right scale-x-0 bg-clay-500 transition-transform duration-500 ease-soft group-hover:origin-left group-hover:scale-x-100"
                                />
                            </a>
                        </Reveal>

                        {/* Penunjuk tahap besar (desktop) */}
                        <div
                            aria-hidden
                            className="mt-14 hidden items-end gap-5 border-t border-stone-300 pt-8 lg:flex"
                        >
                            <span className="relative block h-[7.5rem] overflow-hidden font-display text-[8rem] leading-[0.95] font-light tracking-[-0.05em] text-clay-500 tabular-nums">
                                <AnimatePresence
                                    mode="popLayout"
                                    initial={false}
                                >
                                    <m.span
                                        key={active}
                                        className="block"
                                        initial={{ y: '100%' }}
                                        animate={{ y: '0%' }}
                                        exit={{ y: '-100%' }}
                                        transition={{
                                            duration: 0.6,
                                            ease: EASE,
                                        }}
                                    >
                                        {pad(active + 1)}
                                    </m.span>
                                </AnimatePresence>
                            </span>
                            <span className="pb-3">
                                <span className="block font-display text-2xl text-stone-400">
                                    / {pad(steps.length)}
                                </span>
                                <span className="mt-1 block text-[0.7rem] font-semibold tracking-[0.2em] text-stone-500 uppercase">
                                    {tr('Tahap saat ini')}
                                </span>
                            </span>
                        </div>
                    </div>
                </div>

                <ol
                    ref={listRef}
                    className="relative lg:col-span-6 lg:col-start-7"
                >
                    {/* Garis konstruksi: dasar + skala penggaris + garis terakota yang tergambar saat digulir */}
                    <span
                        aria-hidden
                        className="absolute top-3 bottom-3 left-[1.6rem] w-px bg-stone-300"
                    />
                    <span
                        aria-hidden
                        className="absolute top-3 bottom-3 left-[1.6rem] ml-px w-2.5 ruler-y text-stone-300"
                    />
                    <m.span
                        aria-hidden
                        style={{ scaleY }}
                        className="absolute top-3 bottom-3 left-[1.6rem] w-px origin-top bg-clay-500"
                    />

                    {steps.map((step, i) => {
                        const reached = i <= active;
                        return (
                            <li
                                key={step.id}
                                className="relative grid grid-cols-[3.2rem_1fr] gap-6 pb-16 last:pb-0 sm:gap-8"
                            >
                                <span
                                    className={cn(
                                        'relative z-[1] grid size-[3.2rem] place-items-center rounded-[2px] border font-display text-lg transition-[background-color,color,border-color,box-shadow] duration-500',
                                        reached
                                            ? 'border-clay-500 bg-clay-500 text-stone-50 shadow-[0_0_0_6px_var(--color-stone-100)]'
                                            : 'border-stone-300 bg-stone-100 text-stone-500',
                                    )}
                                >
                                    {pad(i + 1)}
                                </span>
                                <Reveal className="pt-2">
                                    <div
                                        className={cn(
                                            'transition-opacity duration-700',
                                            !reached && 'lg:opacity-55',
                                        )}
                                    >
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                            <h3 className="font-display text-display-sm text-stone-900">
                                                {step.title}
                                            </h3>
                                            {step.duration && (
                                                <span className="inline-flex items-center gap-2 border border-brass-400/70 px-2.5 py-1 text-[0.7rem] font-semibold tracking-[0.12em] text-brass-600 uppercase">
                                                    <span
                                                        aria-hidden
                                                        className="h-px w-3 bg-brass-400"
                                                    />
                                                    {step.duration}
                                                </span>
                                            )}
                                        </div>
                                        {step.description && (
                                            <p className="mt-3 max-w-lg leading-relaxed text-stone-600">
                                                {step.description}
                                            </p>
                                        )}
                                    </div>
                                </Reveal>
                            </li>
                        );
                    })}
                </ol>
            </div>
        </section>
    );
}
