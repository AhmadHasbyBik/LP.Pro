import { AnimatePresence, m, useScroll, useSpring } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useActiveSection } from '@/hooks/use-active-section';
import { useScrollLock } from '@/hooks/use-scroll-lock';
import { trackWhatsapp } from '@/lib/analytics';
import { bagian, tr } from '@/lib/i18n';
import { cn, EASE, whatsappUrl } from '@/lib/utils';
import type { Site } from '@/types';
import { Logo, RoofMark, SocialIcon } from './primitives';

export const NAV_ITEMS = [
    { id: bagian('kawasan'), label: tr('Kawasan') },
    { id: bagian('peta-kawasan'), label: tr('Siteplan') },
    { id: bagian('tipe-unit'), label: tr('Tipe Unit') },
    { id: bagian('simulasi'), label: tr('Simulasi KPR') },
    { id: bagian('galeri'), label: tr('Galeri') },
    { id: bagian('cara-membeli'), label: tr('Cara Membeli') },
    { id: 'faq', label: 'FAQ' },
] as const;

const SECTION_IDS = [...NAV_ITEMS.map((n) => n.id), bagian('kontak')];

export function Navbar({ site, sectionsReady = true }: { site: Site; sectionsReady?: boolean }) {
    const [scrolled, setScrolled] = useState(false);
    const [open, setOpen] = useState(false);
    const active = useActiveSection(SECTION_IDS, sectionsReady);
    const toggleRef = useRef<HTMLButtonElement>(null);
    const firstLinkRef = useRef<HTMLAnchorElement>(null);
    useScrollLock(open);
    const { scrollYProgress } = useScroll();
    const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 24);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        if (!open) return;
        firstLinkRef.current?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setOpen(false);
                toggleRef.current?.focus();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open]);

    useEffect(() => {
        const mq = window.matchMedia('(min-width: 1280px)');
        const onChange = () => mq.matches && setOpen(false);
        mq.addEventListener('change', onChange);
        return () => mq.removeEventListener('change', onChange);
    }, []);

    const wa = whatsappUrl(site.whatsappNumber, site.whatsappMessage);

    return (
        <>
            <a href={`#${bagian('konten')}`} className="sr-only z-[80] rounded-full bg-night-900 px-4 py-2 text-stone-50 focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
                {tr('Lewati ke konten')}
            </a>
            <header
                className={cn(
                    'fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500 ease-soft',
                    scrolled && !open ? 'bg-stone-50/80 shadow-[0_1px_0_0_rgb(28_26_23/0.08)] backdrop-blur-md backdrop-saturate-150' : 'bg-transparent',
                )}
            >
                <nav aria-label={tr('Navigasi utama')} className="container-x flex h-[4.5rem] items-center justify-between gap-6 lg:h-20">
                    <a href="#" className={cn('relative z-[60] shrink-0 transition-colors', open && 'text-stone-50')} aria-label={tr('{0}, kembali ke atas', site.name)}>
                        <Logo name={site.name} image={open ? site.logoLight : site.logo} tone={open ? 'light' : 'dark'} />
                    </a>

                    <ul className="hidden items-center gap-0.5 xl:flex">
                        {NAV_ITEMS.map((item) => {
                            const isActive = active === item.id;
                            return (
                                <li key={item.id}>
                                    <a
                                        href={`#${item.id}`}
                                        aria-current={isActive ? 'true' : undefined}
                                        className={cn(
                                            'relative block px-3 py-2 text-[0.92rem] font-medium transition-colors duration-300',
                                            isActive ? 'text-pine-700' : 'text-stone-600 hover:text-stone-900',
                                        )}
                                    >
                                        {item.label}
                                        {isActive && (
                                            <m.span
                                                layoutId="nav-indicator"
                                                className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-pine-500"
                                                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                                            />
                                        )}
                                    </a>
                                </li>
                            );
                        })}
                    </ul>

                    <div className="flex items-center gap-2">
                        <a
                            href={`#${bagian('kontak')}`}
                            className={cn(
                                'group hidden items-center gap-2 rounded-xl py-2 pr-2 pl-4 text-[0.92rem] font-semibold transition-colors duration-300 sm:inline-flex',
                                active === bagian('kontak') ? 'bg-pine-600 text-stone-50' : 'bg-night-900 text-stone-50 hover:bg-pine-600',
                            )}
                        >
                            {tr('Jadwalkan Survei')}
                            <span className="grid size-7 place-items-center rounded-lg bg-sun-400 text-night-950 transition-transform duration-300 group-hover:rotate-45">
                                <ArrowUpRight className="size-4" aria-hidden />
                            </span>
                        </a>
                        <button
                            ref={toggleRef}
                            type="button"
                            onClick={() => setOpen((v) => !v)}
                            aria-expanded={open}
                            aria-controls="menu-mobile"
                            aria-label={open ? tr('Tutup menu') : tr('Buka menu')}
                            className={cn(
                                'relative z-[60] grid size-11 place-items-center rounded-xl border transition-colors xl:hidden',
                                open ? 'border-stone-50/25 text-stone-50' : 'border-stone-300 text-stone-900',
                            )}
                        >
                            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
                        </button>
                    </div>
                </nav>
                {/* Penanda progres gulir halaman */}
                <m.span
                    aria-hidden
                    style={{ scaleX: progress }}
                    className={cn('absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-pine-600 via-pine-400 to-sun-400 transition-opacity duration-500', scrolled && !open ? 'opacity-100' : 'opacity-0')}
                />
            </header>

            <AnimatePresence>
                {open && (
                    <m.div
                        id="menu-mobile"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Menu"
                        className="siteplan-light fixed inset-0 z-40 flex flex-col overflow-y-auto bg-night-900 text-stone-50 xl:hidden"
                        initial={{ clipPath: 'inset(0 0 100% 0)' }}
                        animate={{ clipPath: 'inset(0 0 0% 0)' }}
                        exit={{ clipPath: 'inset(0 0 100% 0)' }}
                        transition={{ duration: 0.55, ease: EASE }}
                    >
                        <RoofMark className="pointer-events-none absolute -right-20 bottom-0 h-[55vh] w-auto text-stone-50/[0.06]" />
                        <nav aria-label={tr('Navigasi seluler')} className="container-x relative z-[2] flex flex-1 flex-col justify-center pt-24 pb-10">
                            <ul className="space-y-1">
                                {[...NAV_ITEMS, { id: bagian('kontak'), label: tr('Kontak') } as const].map((item, i) => (
                                    <li key={item.id} className="overflow-hidden">
                                        <m.a
                                            ref={i === 0 ? firstLinkRef : undefined}
                                            href={`#${item.id}`}
                                            onClick={() => setOpen(false)}
                                            className="group flex items-baseline gap-4 py-1.5 font-display text-[clamp(2rem,8.5vw,3.2rem)] leading-tight tracking-[-0.04em]"
                                            initial={{ y: '100%', opacity: 0 }}
                                            animate={{ y: 0, opacity: 1 }}
                                            transition={{ duration: 0.6, ease: EASE, delay: 0.15 + i * 0.05 }}
                                        >
                                            <span className="font-sans text-xs font-semibold tracking-widest text-sun-300">{String(i + 1).padStart(2, '0')}</span>
                                            <span className="transition-colors group-hover:text-pine-300">{item.label}</span>
                                        </m.a>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                        <m.div
                            className="container-x relative z-[2] space-y-5 border-t border-stone-50/10 py-8"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.5, duration: 0.5 }}
                        >
                            {wa && (
                                <a
                                    href={wa}
                                    target="_blank"
                                    rel="noopener"
                                    onClick={() => trackWhatsapp('menu_mobile')}
                                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-pine-500 px-6 py-4 font-semibold"
                                >
                                    Chat WhatsApp {site.whatsapp ? `· ${site.whatsapp}` : ''}
                                </a>
                            )}
                            <div className="flex items-center justify-between text-sm text-stone-300">
                                <span>{site.openingHours}</span>
                                <span className="flex gap-3">
                                    {site.socials.map((s) => (
                                        <a key={s.key} href={s.url} target="_blank" rel="noopener" aria-label={s.label} className="hover:text-stone-50">
                                            <SocialIcon name={s.key} className="size-5" />
                                        </a>
                                    ))}
                                </span>
                            </div>
                        </m.div>
                    </m.div>
                )}
            </AnimatePresence>
        </>
    );
}
