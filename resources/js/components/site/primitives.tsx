import {
    animate,
    m,
    useInView,
    useMotionValue,
    useReducedMotion,
    useSpring,
} from 'framer-motion';
import type { HTMLMotionProps } from 'framer-motion';
import { Building2, House, HousePlus, KeyRound, LandPlot, LayoutGrid, MessageCircle, Store, TreePine, Trees, Warehouse } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { LOKAL, tr } from '@/lib/i18n';
import { cn, EASE } from '@/lib/utils';
import type { ResponsiveImage } from '@/types';

/* ------------------------------------------------------------------ */
/* Gambar responsif (WebP + srcset, ukuran tetap → CLS 0)              */
/* ------------------------------------------------------------------ */
type ImgProps = Omit<ComponentProps<'img'>, 'src' | 'srcSet' | 'width' | 'height' | 'alt'> & {
    image: ResponsiveImage | null | undefined;
    sizes: string;
    priority?: boolean;
    alt?: string;
};

export function Img({ image, sizes, priority = false, className, alt, ...rest }: ImgProps) {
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
/* Label section bernomor: "02 · Tipe Unit"                            */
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
                'flex items-center gap-3 text-[0.78rem] font-semibold tracking-[0.16em] uppercase',
                tone === 'dark' ? 'text-stone-600' : 'text-stone-300',
                className,
            )}
        >
            <span
                className={cn(
                    'grid h-6 min-w-9 place-items-center rounded-full px-2 text-[0.72rem] tracking-normal tabular-nums',
                    tone === 'dark' ? 'bg-pine-600 text-stone-50' : 'bg-sun-400 text-night-950',
                )}
            >
                {index}
            </span>
            {children}
        </p>
    );
}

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
/* Judul dengan reveal per kata + kata penekanan berwarna             */
/* ------------------------------------------------------------------ */
export function WordReveal({
    text,
    highlight,
    className,
    as = 'h2',
    delay = 0,
    immediate = false,
    highlightClassName = 'text-pine-600',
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
        <Tag ref={ref} id={id} className={cn('text-balance', className)} aria-label={text}>
            {words.map((word, i) => {
                const clean = word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
                const isHl = !!hl && clean === hl;
                return (
                    <span key={i} aria-hidden className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-bottom">
                        {immediate ? (
                            // Di atas lipatan (hero): animasi CSS, langsung jalan saat tergambar.
                            <span className={cn('intro-rise inline-block', isHl && highlightClassName)} style={{ animationDelay: `${delay + i * 0.06}s` }}>
                                {word}
                            </span>
                        ) : (
                            <m.span
                                className={cn('inline-block will-change-transform', isHl && highlightClassName)}
                                initial={{ y: '110%' }}
                                animate={show ? { y: '0%' } : undefined}
                                transition={{ duration: 0.75, ease: EASE, delay: delay + i * 0.06 }}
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
/* Mask reveal berbentuk atap pelana (signature)                      */
/* ------------------------------------------------------------------ */
const GABLE_FROM = 'polygon(0% 100%, 50% 100%, 100% 100%, 100% 100%, 0% 100%)';
const GABLE_TO = 'polygon(0% 16%, 50% 0%, 100% 16%, 100% 100%, 0% 100%)';
const RECT_FROM = 'polygon(0% 100%, 50% 100%, 100% 100%, 100% 100%, 0% 100%)';
const RECT_TO = 'polygon(0% 0%, 50% 0%, 100% 0%, 100% 100%, 0% 100%)';

export function GableReveal({
    children,
    className,
    delay = 0,
    shape = 'gable',
}: {
    children: ReactNode;
    className?: string;
    delay?: number;
    shape?: 'gable' | 'rect';
}) {
    const [from, to] = shape === 'gable' ? [GABLE_FROM, GABLE_TO] : [RECT_FROM, RECT_TO];
    return (
        <m.div
            className={cn('overflow-hidden', className)}
            initial={{ clipPath: from }}
            whileInView={{ clipPath: to }}
            viewport={{ once: true, margin: '0px 0px -15% 0px' }}
            transition={{ duration: 1.1, ease: EASE, delay }}
        >
            <m.div
                className="h-full w-full"
                initial={{ scale: 1.12 }}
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
export function Magnetic({ children, strength = 0.25, className }: { children: ReactNode; strength?: number; className?: string }) {
    const ref = useRef<HTMLDivElement>(null);
    const reduce = useReducedMotion();
    const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });
    const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.4 });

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
export function Counter({ value, decimals = 0, className }: { value: number; decimals?: number; className?: string }) {
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
    const reduce = useReducedMotion();
    const format = (n: number) => n.toLocaleString(LOKAL, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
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
/* Angka yang "bergulir" halus ke nilai baru (kalkulator)              */
/* ------------------------------------------------------------------ */
export function AnimatedNumber({ value, format, className }: { value: number; format: (n: number) => string; className?: string }) {
    const reduce = useReducedMotion();
    const [display, setDisplay] = useState(value);
    const current = useRef(value);

    useEffect(() => {
        if (reduce) {
            current.current = value;
            setDisplay(value);
            return;
        }
        const controls = animate(current.current, value, {
            duration: 0.7,
            ease: EASE,
            onUpdate: (v) => {
                current.current = v;
                setDisplay(v);
            },
        });
        return () => controls.stop();
    }, [value, reduce]);

    return (
        <span className={cn('tabular-nums', className)}>
            <span className="sr-only">{format(value)}</span>
            <span aria-hidden>{format(display)}</span>
        </span>
    );
}

/* ------------------------------------------------------------------ */
/* Ikon layanan (subset lucide agar bundel kecil)                      */
/* ------------------------------------------------------------------ */
const SERVICE_ICONS: Record<string, LucideIcon> = {
    house: House,
    'house-plus': HousePlus,
    'building-2': Building2,
    store: Store,
    warehouse: Warehouse,
    'land-plot': LandPlot,
    'key-round': KeyRound,
    trees: Trees,
    'tree-pine': TreePine,
    'layout-grid': LayoutGrid,
};

export function ServiceIcon({ name, className }: { name: string | null; className?: string }) {
    const Icon = (name && SERVICE_ICONS[name]) || House;
    return <Icon className={className} strokeWidth={1.6} aria-hidden />;
}

/* ------------------------------------------------------------------ */
/* Ikon merek (lucide v1 tidak lagi menyertakan logo merek)            */
/* ------------------------------------------------------------------ */
type IconProps = { className?: string };

export function WhatsappIcon({ className }: IconProps) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
            <path d="M19.05 4.91A9.82 9.82 0 0 0 12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.91-7.01Zm-7.01 15.24h-.01a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.22-8.24 8.22Zm4.52-6.16c-.25-.12-1.46-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.46-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" />
        </svg>
    );
}

export function SocialIcon({ name, className }: { name: string; className?: string }) {
    const paths: Record<string, ReactNode> = {
        instagram: (
            <>
                <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" />
            </>
        ),
        facebook: <path fill="currentColor" d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.85.25-1.45 1.47-1.45h1.55V4.48A20 20 0 0 0 14.27 4.4c-2.2 0-3.72 1.35-3.72 3.82v2.28H8v3h2.55V21h2.95Z" />,
        tiktok: <path fill="currentColor" d="M16.6 3h-2.9v12.1a2.7 2.7 0 1 1-2.7-2.7c.28 0 .55.04.8.12V9.55a5.7 5.7 0 1 0 4.8 5.62V9.1a7 7 0 0 0 4 1.25V7.4A4.1 4.1 0 0 1 16.6 3Z" />,
        youtube: (
            <>
                <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <path fill="currentColor" d="m10 9.2 5 2.8-5 2.8V9.2Z" />
            </>
        ),
        linkedin: <path fill="currentColor" d="M6.94 8.5H3.56V20h3.38V8.5ZM5.25 3.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92ZM20.44 13.4c0-3.1-1.66-4.54-3.87-4.54-1.78 0-2.58.98-3.02 1.66V8.5h-3.38V20h3.38v-6.2c0-1.64.31-3.22 2.34-3.22 2 0 2.03 1.87 2.03 3.33V20h3.38l-.86-6.6Z" />,
        pinterest: <path fill="currentColor" d="M12.04 2.5a9.5 9.5 0 0 0-3.46 18.35c-.08-.78-.16-1.98.03-2.84l1.24-5.27s-.32-.63-.32-1.57c0-1.47.85-2.57 1.91-2.57.9 0 1.34.68 1.34 1.49 0 .9-.58 2.26-.88 3.52-.25 1.05.53 1.9 1.56 1.9 1.87 0 3.31-1.97 3.31-4.82 0-2.52-1.81-4.28-4.4-4.28-3 0-4.76 2.25-4.76 4.57 0 .91.35 1.88.78 2.41.09.1.1.2.07.3l-.29 1.19c-.05.19-.15.23-.35.14-1.31-.61-2.13-2.53-2.13-4.07 0-3.31 2.41-6.36 6.94-6.36 3.65 0 6.48 2.6 6.48 6.07 0 3.62-2.28 6.54-5.45 6.54-1.06 0-2.07-.55-2.41-1.21l-.66 2.5c-.24.91-.88 2.06-1.31 2.75A9.5 9.5 0 1 0 12.04 2.5Z" />,
    };
    return (
        <svg viewBox="0 0 24 24" aria-hidden className={className}>
            {paths[name] ?? <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.6" />}
        </svg>
    );
}

/* ------------------------------------------------------------------ */
/* Logo                                                                */
/* ------------------------------------------------------------------ */
/** Tanda merek: atap pelana di atas tiga pohon/kavling (rumah di tengah hijau). */
export function RoofMark({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 40 36" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
            <path d="M3 17 20 3l17 14" />
            <path d="M9 13v20h22V13" />
            <path d="M16.5 33v-8.5h7V33" opacity=".6" />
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
        return <img src={image.src} alt={name} width={image.width ?? undefined} height={image.height ?? undefined} className={cn('h-9 w-auto', className)} />;
    }
    return (
        <span className={cn('inline-flex items-center gap-2.5', tone === 'dark' ? 'text-stone-900' : 'text-stone-50', className)}>
            <span className={cn('grid size-9 place-items-center rounded-[0.7rem]', tone === 'dark' ? 'bg-pine-600 text-stone-50' : 'bg-sun-400 text-night-950')}>
                <RoofMark className="h-[1.15rem] w-[1.3rem]" />
            </span>
            <span className="text-[1.2rem] leading-none font-bold tracking-[-0.03em]">{name}</span>
        </span>
    );
}

/* ------------------------------------------------------------------ */
/* Bintang rating                                                      */
/* ------------------------------------------------------------------ */
export function Stars({ value, className }: { value: number; className?: string }) {
    return (
        <span className={cn('inline-flex gap-0.5', className)} role="img" aria-label={tr('Rating {0} dari 5', value)}>
            {Array.from({ length: 5 }, (_, i) => (
                <svg key={i} viewBox="0 0 20 20" className={cn('size-4', i < Math.round(value) ? 'text-sun-400' : 'text-stone-300')} fill="currentColor" aria-hidden>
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
