import { m } from 'framer-motion';
import { tr } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { drawVariants, fadeVariants } from './primitives';

/*
 * Gambar garis dekoratif (aria-hidden) yang "digambar" saat masuk layar.
 * Semua garis memakai stroke tipis agar terasa seperti gambar kerja.
 */

type Line = { d: string; className: string; width?: number; dash?: string };

const PLAN: Line[] = [
    // Dinding luar & dalam (ganda), dengan bukaan pintu dan jendela
    {
        d: 'M60 70H130M230 70H390M510 70H580V250M580 330V410H230M150 410H60V70',
        className: 'text-stone-800',
        width: 1.6,
    },
    {
        d: 'M70 80H130M230 80H390M510 80H570V250M570 330V400H230M150 400H70V80',
        className: 'text-stone-800',
        width: 1.6,
    },
    // Dinding interior
    {
        d: 'M330 80V200M340 80V200M330 270V400M340 270V400M330 200H340M330 270H340M340 230H500M340 240H500M560 230H570M560 240H570M500 230V240M560 230V240',
        className: 'text-stone-800',
        width: 1.3,
    },
    // Kaca jendela + kusen
    {
        d: 'M130 70V80M230 70V80M130 73.5H230M130 76.5H230M390 70V80M510 70V80M390 73.5H510M390 76.5H510M570 250H580M570 330H580M573.5 250V330M576.5 250V330M150 400V410M230 400V410',
        className: 'text-stone-600',
        width: 0.8,
    },
    // Daun pintu + ayunan
    {
        d: 'M150 400V320M340 200H410M500 240V300',
        className: 'text-stone-700',
        width: 1,
    },
    {
        d: 'M150 320A80 80 0 0 1 230 400M410 200A70 70 0 0 1 340 270M500 300A60 60 0 0 0 560 240',
        className: 'text-stone-500',
        width: 0.7,
        dash: '3 3',
    },
    // Furnitur
    {
        d: 'M100 250H260V306H100ZM100 266H260M154 200a26 26 0 1 0 52 0a26 26 0 1 0 -52 0M360 100H460V210H360ZM370 108H405V124H370ZM415 108H450V124H415ZM360 140H460M570 290H540V370H380V400M455 377H491V393H455ZM549 305a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M549 330a6 6 0 1 0 12 0a6 6 0 1 0 -12 0M390 285H470V329H390ZM400 275H418V283H400ZM442 275H460V283H442ZM400 331H418V339H400ZM442 331H460V339H442Z',
        className: 'text-stone-400',
        width: 0.8,
    },
    // Garis potongan A–A
    {
        d: 'M30 170H610',
        className: 'text-clay-500/60',
        width: 0.7,
        dash: '14 4 2 4',
    },
    // Garis ukur
    {
        d: 'M60 40H580M60 33V60M330 33V60M580 33V60M55 45L65 35M325 45L335 35M575 45L585 35M30 70V410M23 70H50M23 410H50M25 75L35 65M25 415L35 405',
        className: 'text-clay-500',
        width: 0.8,
    },
    // Panah utara + penanda potongan
    {
        d: 'M612 410a14 14 0 1 0 0.01 0M612 396L618 424L612 418L606 424ZM20 170a10 10 0 1 0 0.01 0M620 170a10 10 0 1 0 0.01 0',
        className: 'text-stone-600',
        width: 0.8,
    },
];

const LABELS: {
    x: number;
    y: number;
    t: string;
    className?: string;
    rotate?: boolean;
}[] = [
    { x: 200, y: 140, t: tr('R. KELUARGA') },
    { x: 515, y: 160, t: tr('KAMAR') },
    { x: 420, y: 262, t: tr('DAPUR & MAKAN') },
    { x: 195, y: 32, t: '5.400', className: 'fill-clay-600' },
    { x: 455, y: 32, t: '4.800', className: 'fill-clay-600' },
    { x: 18, y: 240, t: '6.800', className: 'fill-clay-600', rotate: true },
    { x: 20, y: 173.5, t: 'A', className: 'fill-clay-600' },
    { x: 620, y: 173.5, t: 'A', className: 'fill-clay-600' },
    { x: 612, y: 450, t: tr('U') },
];

export function FloorPlan({ className }: { className?: string }) {
    return (
        <m.svg
            aria-hidden
            viewBox="0 0 640 460"
            fill="none"
            className={cn('overflow-visible', className)}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '0px 0px -15% 0px' }}
        >
            {PLAN.map((line, i) => (
                <m.path
                    key={i}
                    d={line.d}
                    custom={i}
                    // pathLength memakai stroke-dasharray, jadi garis putus-putus cukup memudar
                    variants={line.dash ? fadeVariants : drawVariants}
                    stroke="currentColor"
                    strokeWidth={line.width ?? 1}
                    strokeDasharray={line.dash}
                    strokeLinecap="square"
                    className={line.className}
                />
            ))}
            {LABELS.map((l, i) => (
                <m.text
                    key={l.t + i}
                    x={l.x}
                    y={l.y}
                    custom={i}
                    variants={fadeVariants}
                    textAnchor="middle"
                    transform={
                        l.rotate ? `rotate(-90 ${l.x} ${l.y})` : undefined
                    }
                    className={cn(
                        'fill-stone-500 font-sans text-[9px] font-semibold tracking-[0.18em]',
                        l.className,
                    )}
                >
                    {l.t}
                </m.text>
            ))}
        </m.svg>
    );
}

/** Lengkung konsentris ala tampak pintu: digambar berurutan dari dalam ke luar. */
export function ArchesDrawing({
    className,
    count = 9,
}: {
    className?: string;
    count?: number;
}) {
    return (
        <m.svg
            viewBox="0 0 800 600"
            preserveAspectRatio="xMidYMax slice"
            className={className}
            aria-hidden
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '0px 0px -20% 0px' }}
        >
            {Array.from({ length: count }, (_, i) => {
                const w = 120 + i * 85;
                const x = 400 - w / 2;
                const top = 600 - (w * 0.62 + 140);
                return (
                    <m.path
                        key={i}
                        custom={i}
                        variants={drawVariants}
                        d={`M${x} 600V${top + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V600`}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1"
                        strokeOpacity={0.5 - i * 0.04}
                    />
                );
            })}
            {/* sumbu tengah putus-putus */}
            <m.path
                custom={count}
                variants={fadeVariants}
                d="M400 0V600"
                stroke="currentColor"
                strokeWidth="0.8"
                strokeDasharray="18 6 3 6"
                strokeOpacity={0.35}
            />
        </m.svg>
    );
}
