import {
    animate,
    m,
    useInView,
    useMotionValue,
    useReducedMotion,
    useSpring,
} from 'framer-motion';
import type { HTMLMotionProps } from 'framer-motion';
import { Armchair, Building2, DraftingCompass, Hammer, House, Lamp, LayoutGrid, MessageCircle, PaintRoller, Ruler, Sofa, Store, Trees } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { LOKAL, tr } from '@/lib/i18n';
import { cn, EASE } from '@/lib/utils';
import type { ResponsiveImage } from '@/types';

/* ------------------------------------------------------------------ */
/* Gambar responsif (WebP + srcset, ukuran tetap → CLS 0)              */
/* ------------------------------------------------------------------ */
type ImgProps = Omit<
    ComponentProps<'img'>,
    'src' | 'srcSet' | 'width' | 'height' | 'alt'
> & {
    image: ResponsiveImage | null | undefined;
    sizes: string;
    priority?: boolean;
    alt?: string;
};

export function Img({
    image,
    sizes,
    priority = false,
    className,
    alt,
    ...rest
}: ImgProps) {
    if (!image) return null;

    return (
        <img
            src={image.src}
            srcSet={image.srcset ?? undefined}
            sizes={image.srcset ? sizes : undefined}
            width={image.width ?? undefined}
            height={image.height ?? undefined}
            alt={alt ?? image.alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding={priority ? 'sync' : 'async'}
            fetchPriority={priority ? 'high' : 'auto'}
            className={cn('block h-full w-full object-cover', className)}
            {...rest}
        />
    );
}

/* ------------------------------------------------------------------ */
/* Label section bernomor: "02 — Layanan" (garis tergambar saat terlihat) */
/* ------------------------------------------------------------------ */
export function SectionLabel({
    index,
    children,
    tone = 'dark',
    className,
}: {
    index: string;
    children: ReactNode;
    tone?: 'dark' | 'light';
    className?: string;
}) {
    return (
        <p
            className={cn(
                'flex items-center gap-3 text-[0.8rem] font-medium tracking-[0.18em] uppercase',
                tone === 'dark' ? 'text-stone-600' : 'text-stone-300',
                className,
            )}
        >
            <span
                className={cn(
                    'font-display text-base tracking-normal normal-case italic',
                    tone === 'dark' ? 'text-clay-500' : 'text-brass-300',
                )}
            >
                {index}
            </span>
            <m.span
                aria-hidden
                className={cn(
                    'relative h-px w-12 origin-left',
                    tone === 'dark' ? 'bg-brass-400' : 'bg-brass-400/70',
                )}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
            >
                {/* ujung garis ukur */}
                <span className="absolute -top-1 right-0 h-[9px] w-px bg-current opacity-70" />
            </m.span>
            {children}
        </p>
    );
}

/* ------------------------------------------------------------------ */
/* Garis ukur (dimension line) ala gambar kerja: |—— 2.400 ——|          */
/* ------------------------------------------------------------------ */
export function Dimension({
    label,
    axis = 'x',
    intro = false,
    delay = 0,
    className,
}: {
    label: string;
    axis?: 'x' | 'y';
    /** true: animasi CSS (hero, sebelum JS animasi dimuat) */
    intro?: boolean;
    delay?: number;
    className?: string;
}) {
    const horizontal = axis === 'x';
    const seg = horizontal
        ? 'h-px flex-1 bg-current'
        : 'w-px flex-1 bg-current';
    const tick = cn(
        'absolute bg-current',
        horizontal
            ? 'top-1/2 h-3.5 w-px -translate-y-1/2'
            : 'left-1/2 h-px w-3.5 -translate-x-1/2',
    );
    // garis miring 45° di ujung: penanda ukuran khas gambar arsitektur
    const slash = cn(
        'absolute rotate-45 bg-current',
        horizontal
            ? 'top-1/2 h-2.5 w-px -translate-y-1/2'
            : 'left-1/2 h-px w-2.5 -translate-x-1/2',
    );
    const body = (
        <>
            <span className={cn(tick, horizontal ? 'left-0' : 'top-0')} />
            <span className={cn(slash, horizontal ? 'left-0' : 'top-0')} />
            <span className={seg} />
            <span
                className={cn(
                    'shrink-0 font-sans text-[0.68rem] font-medium tracking-[0.14em] tabular-nums',
                    horizontal
                        ? 'px-2.5'
                        : 'rotate-180 py-2.5 [writing-mode:vertical-rl]',
                )}
            >
                {label}
            </span>
            <span className={seg} />
            <span className={cn(tick, horizontal ? 'right-0' : 'bottom-0')} />
            <span className={cn(slash, horizontal ? 'right-0' : 'bottom-0')} />
        </>
    );
    const base = cn(
        'pointer-events-none relative flex items-center select-none',
        horizontal ? 'w-full' : 'h-full flex-col',
        className,
    );

    if (intro) {
        return (
            <span
                aria-hidden
                className={cn(
                    base,
                    horizontal ? 'intro-stretch-x' : 'intro-stretch-y',
                )}
                style={{ animationDelay: `${delay}s` }}
            >
                {body}
            </span>
        );
    }
    return (
        <m.span
            aria-hidden
            className={cn(base, horizontal ? 'origin-left' : 'origin-top')}
            initial={horizontal ? { scaleX: 0 } : { scaleY: 0 }}
            whileInView={horizontal ? { scaleX: 1 } : { scaleY: 1 }}
            viewport={{ once: true, margin: '0px 0px -10% 0px' }}
            transition={{ duration: 1.1, ease: EASE, delay }}
        >
            {body}
        </m.span>
    );
}

/* ------------------------------------------------------------------ */
/* Tanda potong di sudut bingkai (crop / registration marks)           */
/* ------------------------------------------------------------------ */
export function CropMarks({
    className,
    size = 'size-3',
}: {
    className?: string;
    size?: string;
}) {
    const corner = cn('absolute border-current', size);
    return (
        <span
            aria-hidden
            className={cn('pointer-events-none absolute -inset-2', className)}
        >
            <span className={cn(corner, 'top-0 left-0 border-t border-l')} />
            <span className={cn(corner, 'top-0 right-0 border-t border-r')} />
            <span className={cn(corner, 'bottom-0 left-0 border-b border-l')} />
            <span
                className={cn(corner, 'right-0 bottom-0 border-r border-b')}
            />
        </span>
    );
}

/* ------------------------------------------------------------------ */
/* Varian untuk menggambar garis SVG saat terlihat (stroke reveal)     */
/* Pakai pada <m.svg initial="hidden" whileInView="show"> + <m.path>   */
/* ------------------------------------------------------------------ */
export const drawVariants = {
    hidden: { pathLength: 0, opacity: 0 },
    show: (i: number = 0) => ({
        pathLength: 1,
        opacity: 1,
        transition: {
            pathLength: {
                duration: 1.6,
                ease: [0.65, 0, 0.35, 1] as const,
                delay: i * 0.09,
            },
            opacity: { duration: 0.01, delay: i * 0.09 },
        },
    }),
};

export const fadeVariants = {
    hidden: { opacity: 0 },
    show: (i: number = 0) => ({
        opacity: 1,
        transition: { duration: 0.6, delay: 0.6 + i * 0.09 },
    }),
};

/* ------------------------------------------------------------------ */
/* Reveal: muncul lembut saat terlihat                                 */
/* ------------------------------------------------------------------ */
export function Reveal({
    children,
    delay = 0,
    y = 24,
    className,
    as = 'div',
    ...rest
}: {
    children: ReactNode;
    delay?: number;
    y?: number;
    className?: string;
    as?: 'div' | 'li' | 'p' | 'span' | 'article';
} & Omit<HTMLMotionProps<'div'>, 'children'>) {
    const Comp = m[as] as typeof m.div;
    return (
        <Comp
            initial={{ opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -12% 0px' }}
            transition={{ duration: 0.6, ease: EASE, delay }}
            className={className}
            {...rest}
        >
            {children}
        </Comp>
    );
}

/* ------------------------------------------------------------------ */
/* Judul dengan reveal per kata + kata penekanan miring                */
/* ------------------------------------------------------------------ */
export function WordReveal({
    text,
    highlight,
    className,
    as = 'h2',
    delay = 0,
    immediate = false,
    highlightClassName = 'text-clay-500',
    id,
}: {
    id?: string;
    text: string;
    highlight?: string | null;
    className?: string;
    as?: 'h1' | 'h2' | 'h3' | 'p';
    delay?: number;
    immediate?: boolean;
    highlightClassName?: string;
}) {
    const ref = useRef<HTMLHeadingElement>(null);
    const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
    const show = immediate || inView;
    const words = text.split(/\s+/).filter(Boolean);
    const hl = highlight?.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
    const Tag = as;

    return (
        <Tag
            ref={ref}
            id={id}
            className={cn('text-balance', className)}
            aria-label={text}
        >
            {words.map((word, i) => {
                const clean = word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
                const isHl = !!hl && clean === hl;
                return (
                    <span
                        key={i}
                        aria-hidden
                        className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-bottom"
                    >
                        {immediate ? (
                            // Di atas lipatan (hero): animasi CSS, langsung jalan saat tergambar.
                            <span
                                className={cn(
                                    'intro-rise inline-block',
                                    isHl && cn('italic', highlightClassName),
                                )}
                                style={{
                                    animationDelay: `${delay + i * 0.06}s`,
                                }}
                            >
                                {word}
                            </span>
                        ) : (
                            <m.span
                                className={cn(
                                    'inline-block will-change-transform',
                                    isHl && cn('italic', highlightClassName),
                                )}
                                initial={{ y: '110%' }}
                                animate={show ? { y: '0%' } : undefined}
                                transition={{
                                    duration: 0.75,
                                    ease: EASE,
                                    delay: delay + i * 0.06,
                                }}
                            >
                                {word}
                            </m.span>
                        )}
                        {i < words.length - 1 ? ' ' : ''}
                    </span>
                );
            })}
        </Tag>
    );
}

/* ------------------------------------------------------------------ */
/* Mask reveal berbentuk lengkung (signature)                          */
/* ------------------------------------------------------------------ */
export function ArchReveal({
    children,
    className,
    delay = 0,
    shape = 'arch',
}: {
    children: ReactNode;
    className?: string;
    delay?: number;
    shape?: 'arch' | 'rect';
}) {
    const radius = shape === 'arch' ? 'round 999px 999px 0 0' : 'round 0';
    return (
        <m.div
            className={cn(
                'overflow-hidden',
                shape === 'arch' && 'arch',
                className,
            )}
            initial={{ clipPath: `inset(100% 0% 0% 0% ${radius})` }}
            whileInView={{ clipPath: `inset(0% 0% 0% 0% ${radius})` }}
            viewport={{ once: true, margin: '0px 0px -15% 0px' }}
            transition={{ duration: 1.1, ease: EASE, delay }}
        >
            <m.div
                className="h-full w-full"
                initial={{ scale: 1.15 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, margin: '0px 0px -15% 0px' }}
                transition={{ duration: 1.4, ease: EASE, delay }}
            >
                {children}
            </m.div>
        </m.div>
    );
}

/* ------------------------------------------------------------------ */
/* Hover magnetik halus untuk CTA utama                                */
/* ------------------------------------------------------------------ */
export function Magnetic({
    children,
    strength = 0.25,
    className,
}: {
    children: ReactNode;
    strength?: number;
    className?: string;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const reduce = useReducedMotion();
    const x = useSpring(useMotionValue(0), {
        stiffness: 220,
        damping: 18,
        mass: 0.4,
    });
    const y = useSpring(useMotionValue(0), {
        stiffness: 220,
        damping: 18,
        mass: 0.4,
    });

    return (
        <m.div
            ref={ref}
            className={cn('inline-block', className)}
            style={{ x, y }}
            onPointerMove={(e) => {
                if (reduce || e.pointerType !== 'mouse' || !ref.current) return;
                const r = ref.current.getBoundingClientRect();
                x.set((e.clientX - (r.left + r.width / 2)) * strength);
                y.set((e.clientY - (r.top + r.height / 2)) * strength);
            }}
            onPointerLeave={() => {
                x.set(0);
                y.set(0);
            }}
        >
            {children}
        </m.div>
    );
}

/* ------------------------------------------------------------------ */
/* Counter angka saat terlihat                                         */
/* ------------------------------------------------------------------ */
export function Counter({
    value,
    decimals = 0,
    className,
}: {
    value: number;
    decimals?: number;
    className?: string;
}) {
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
    const reduce = useReducedMotion();
    const format = (n: number) =>
        n.toLocaleString(LOKAL, {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
        });
    const [display, setDisplay] = useState(() => format(0));

    useEffect(() => {
        if (!inView) return;
        if (reduce) {
            setDisplay(format(value));
            return;
        }
        const controls = animate(0, value, {
            duration: 1.8,
            ease: EASE,
            onUpdate: (v) => setDisplay(format(v)),
        });
        return () => controls.stop();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [inView, value, reduce]);

    return (
        <span ref={ref} className={cn('tabular-nums', className)}>
            {/* Nilai akhir untuk pembaca layar, animasi hanya visual */}
            <span className="sr-only">{format(value)}</span>
            <span aria-hidden>{display}</span>
        </span>
    );
}

/* ------------------------------------------------------------------ */
/* Ikon layanan (subset lucide agar bundel kecil)                      */
/* ------------------------------------------------------------------ */
const SERVICE_ICONS: Record<string, LucideIcon> = {
    sofa: Sofa,
    house: House,
    hammer: Hammer,
    store: Store,
    armchair: Armchair,
    ruler: Ruler,
    'drafting-compass': DraftingCompass,
    'paint-roller': PaintRoller,
    lamp: Lamp,
    'building-2': Building2,
    trees: Trees,
    'layout-grid': LayoutGrid,
};

export function ServiceIcon({
    name,
    className,
}: {
    name: string | null;
    className?: string;
}) {
    const Icon = (name && SERVICE_ICONS[name]) || LayoutGrid;
    return <Icon className={className} strokeWidth={1.4} aria-hidden />;
}

/* ------------------------------------------------------------------ */
/* Ikon merek (lucide v1 tidak lagi menyertakan logo merek)            */
/* ------------------------------------------------------------------ */
type IconProps = { className?: string };

export function WhatsappIcon({ className }: IconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden
            className={className}
        >
            <path d="M19.05 4.91A9.82 9.82 0 0 0 12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.91-7.01Zm-7.01 15.24h-.01a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.22-8.24 8.22Zm4.52-6.16c-.25-.12-1.46-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.46-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" />
        </svg>
    );
}

export function SocialIcon({
    name,
    className,
}: {
    name: string;
    className?: string;
}) {
    const paths: Record<string, ReactNode> = {
        instagram: (
            <>
                <rect
                    x="3"
                    y="3"
                    width="18"
                    height="18"
                    rx="5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                />
                <circle
                    cx="12"
                    cy="12"
                    r="4.2"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                />
                <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" />
            </>
        ),
        facebook: (
            <path
                fill="currentColor"
                d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.85.25-1.45 1.47-1.45h1.55V4.48A20 20 0 0 0 14.27 4.4c-2.2 0-3.72 1.35-3.72 3.82v2.28H8v3h2.55V21h2.95Z"
            />
        ),
        tiktok: (
            <path
                fill="currentColor"
                d="M16.6 3h-2.9v12.1a2.7 2.7 0 1 1-2.7-2.7c.28 0 .55.04.8.12V9.55a5.7 5.7 0 1 0 4.8 5.62V9.1a7 7 0 0 0 4 1.25V7.4A4.1 4.1 0 0 1 16.6 3Z"
            />
        ),
        youtube: (
            <>
                <rect
                    x="2.5"
                    y="5.5"
                    width="19"
                    height="13"
                    rx="3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                />
                <path fill="currentColor" d="m10 9.2 5 2.8-5 2.8V9.2Z" />
            </>
        ),
        linkedin: (
            <path
                fill="currentColor"
                d="M6.94 8.5H3.56V20h3.38V8.5ZM5.25 3.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92ZM20.44 13.4c0-3.1-1.66-4.54-3.87-4.54-1.78 0-2.58.98-3.02 1.66V8.5h-3.38V20h3.38v-6.2c0-1.64.31-3.22 2.34-3.22 2 0 2.03 1.87 2.03 3.33V20h3.38l-.86-6.6Z"
            />
        ),
        pinterest: (
            <path
                fill="currentColor"
                d="M12.04 2.5a9.5 9.5 0 0 0-3.46 18.35c-.08-.78-.16-1.98.03-2.84l1.24-5.27s-.32-.63-.32-1.57c0-1.47.85-2.57 1.91-2.57.9 0 1.34.68 1.34 1.49 0 .9-.58 2.26-.88 3.52-.25 1.05.53 1.9 1.56 1.9 1.87 0 3.31-1.97 3.31-4.82 0-2.52-1.81-4.28-4.4-4.28-3 0-4.76 2.25-4.76 4.57 0 .91.35 1.88.78 2.41.09.1.1.2.07.3l-.29 1.19c-.05.19-.15.23-.35.14-1.31-.61-2.13-2.53-2.13-4.07 0-3.31 2.41-6.36 6.94-6.36 3.65 0 6.48 2.6 6.48 6.07 0 3.62-2.28 6.54-5.45 6.54-1.06 0-2.07-.55-2.41-1.21l-.66 2.5c-.24.91-.88 2.06-1.31 2.75A9.5 9.5 0 1 0 12.04 2.5Z"
            />
        ),
    };
    return (
        <svg viewBox="0 0 24 24" aria-hidden className={className}>
            {paths[name] ?? (
                <circle
                    cx="12"
                    cy="12"
                    r="8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                />
            )}
        </svg>
    );
}

/* ------------------------------------------------------------------ */
/* Logo                                                                */
/* ------------------------------------------------------------------ */
export function ArchMark({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 32 40"
            aria-hidden
            className={className}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
        >
            <path d="M3 39V16C3 8.8 8.8 3 16 3s13 5.8 13 13v23" />
            <path d="M10 39V19a6 6 0 0 1 12 0v20" opacity=".55" />
        </svg>
    );
}

export function Logo({
    name,
    image,
    tone = 'dark',
    className,
}: {
    name: string;
    image?: ResponsiveImage | null;
    tone?: 'dark' | 'light';
    className?: string;
}) {
    if (image) {
        return (
            <img
                src={image.src}
                alt={name}
                width={image.width ?? undefined}
                height={image.height ?? undefined}
                className={cn('h-9 w-auto', className)}
            />
        );
    }
    return (
        <span
            className={cn(
                'inline-flex items-center gap-2.5',
                tone === 'dark' ? 'text-stone-900' : 'text-stone-50',
                className,
            )}
        >
            <ArchMark
                className={cn(
                    'h-7 w-[1.4rem]',
                    tone === 'dark' ? 'text-clay-500' : 'text-brass-300',
                )}
            />
            <span className="font-display text-[1.35rem] leading-none font-[450] tracking-[-0.01em]">
                {name}
            </span>
        </span>
    );
}

/* ------------------------------------------------------------------ */
/* Bintang rating                                                      */
/* ------------------------------------------------------------------ */
export function Stars({
    value,
    className,
}: {
    value: number;
    className?: string;
}) {
    return (
        <span
            className={cn('inline-flex gap-0.5', className)}
            role="img"
            aria-label={tr('Rating {0} dari 5', value)}
        >
            {Array.from({ length: 5 }, (_, i) => (
                <svg
                    key={i}
                    viewBox="0 0 20 20"
                    className={cn(
                        'size-4',
                        i < Math.round(value)
                            ? 'text-brass-400'
                            : 'text-stone-300',
                    )}
                    fill="currentColor"
                    aria-hidden
                >
                    <path d="m10 1.6 2.6 5.3 5.8.85-4.2 4.1 1 5.8L10 14.9l-5.2 2.75 1-5.8-4.2-4.1 5.8-.85L10 1.6Z" />
                </svg>
            ))}
        </span>
    );
}

/** Ikon tombol tanya: logo WhatsApp bila nomornya diisi, selain itu gelembung pesan biasa. */
export function IkonTanya({ wa, className }: IconProps & { wa: boolean }) {
    return wa ? <WhatsappIcon className={className} /> : <MessageCircle className={className} aria-hidden />;
}
