import { AnimatePresence, m } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useActiveSection } from '@/hooks/use-active-section';
import { useScrollLock } from '@/hooks/use-scroll-lock';
import { trackWhatsapp } from '@/lib/analytics';
import { bagian, tr } from '@/lib/i18n';
import { cn, EASE, whatsappUrl } from '@/lib/utils';
import type { Site } from '@/types';
import { Logo, SeruniMark, SocialIcon } from './primitives';

export const NAV_ITEMS = [
    { id: bagian('tentang'), label: tr('Tentang') },
    { id: bagian('perawatan'), label: tr('Perawatan') },
    { id: bagian('reservasi'), label: tr('Reservasi') },
    { id: bagian('galeri'), label: tr('Galeri') },
    { id: bagian('alur'), label: tr('Alur') },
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
        const mq = window.matchMedia('(min-width: 1024px)');
        const onChange = () => mq.matches && setOpen(false);
        mq.addEventListener('change', onChange);
        return () => mq.removeEventListener('change', onChange);
    }, []);

    const wa = whatsappUrl(site.whatsappNumber, site.whatsappMessage);

    return (
        <>
            <a href={`#${bagian('konten')}`} className="sr-only z-[80] rounded-full bg-plum-900 px-4 py-2 text-stone-50 focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
                {tr('Lewati ke konten')}
            </a>
            <header
                className={cn(
                    'fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500 ease-soft',
                    scrolled && !open ? 'bg-stone-50/80 shadow-[0_1px_0_0_rgb(34_18_27/0.08)] backdrop-blur-md backdrop-saturate-150' : 'bg-transparent',
                )}
            >
                <nav aria-label={tr('Navigasi utama')} className="container-x flex h-[4.5rem] items-center justify-between gap-6 lg:h-20">
                    <a href="#" className={cn('relative z-[60] shrink-0 transition-colors', open && 'text-stone-50')} aria-label={tr('{0}, kembali ke atas', site.name)}>
                        <Logo name={site.name} image={open ? site.logoLight : site.logo} tone={open ? 'light' : 'dark'} />
                    </a>

                    <ul className="hidden items-center gap-1 lg:flex">
                        {NAV_ITEMS.map((item) => {
                            const isActive = active === item.id;
                            return (
                                <li key={item.id}>
                                    <a
                                        href={`#${item.id}`}
                                        aria-current={isActive ? 'true' : undefined}
                                        className={cn(
                                            'relative block px-3.5 py-2 text-[0.94rem] transition-colors duration-300',
                                            isActive ? 'text-stone-900' : 'text-stone-600 hover:text-stone-900',
                                        )}
                                    >
                                        {item.label}
                                        {isActive && (
                                            <m.span
                                                layoutId="nav-indicator"
                                                className="absolute inset-x-3.5 -bottom-0.5 h-px bg-rose-500"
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
                            href={`#${bagian('reservasi')}`}
                            className={cn(
                                'group hidden items-center gap-2 rounded-full py-2.5 pr-2.5 pl-5 text-[0.94rem] font-medium transition-colors duration-300 sm:inline-flex',
                                active === bagian('reservasi') ? 'bg-rose-500 text-stone-50' : 'bg-plum-900 text-stone-50 hover:bg-rose-500',
                            )}
                        >
                            {tr('Reservasi')}
                            <span className="grid size-7 place-items-center rounded-full bg-stone-50/15 transition-transform duration-300 group-hover:rotate-45">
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
                                'relative z-[60] grid size-11 place-items-center rounded-full border transition-colors lg:hidden',
                                open ? 'border-stone-50/25 text-stone-50' : 'border-stone-300 text-stone-900',
                            )}
                        >
                            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
                        </button>
                    </div>
                </nav>
            </header>

            <AnimatePresence>
                {open && (
                    <m.div
                        id="menu-mobile"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Menu"
                        className="grain fixed inset-0 z-40 flex flex-col overflow-y-auto bg-plum-900 text-stone-50 lg:hidden"
                        initial={{ clipPath: 'inset(0 0 100% 0)' }}
                        animate={{ clipPath: 'inset(0 0 0% 0)' }}
                        exit={{ clipPath: 'inset(0 0 100% 0)' }}
                        transition={{ duration: 0.55, ease: EASE }}
                    >
                        <SeruniMark className="pointer-events-none absolute -right-32 -bottom-24 size-[34rem] text-stone-50/[0.06]" />
                        <nav aria-label={tr('Navigasi seluler')} className="container-x relative z-[2] flex flex-1 flex-col justify-center pt-24 pb-10">
                            <ul className="space-y-1">
                                {[...NAV_ITEMS, { id: bagian('kontak'), label: tr('Kontak') } as const].map((item, i) => (
                                    <li key={item.id} className="overflow-hidden">
                                        <m.a
                                            ref={i === 0 ? firstLinkRef : undefined}
                                            href={`#${item.id}`}
                                            onClick={() => setOpen(false)}
                                            className="group flex items-baseline gap-4 py-1.5 font-display text-[clamp(2.2rem,9vw,3.4rem)] leading-tight"
                                            initial={{ y: '100%', opacity: 0 }}
                                            animate={{ y: 0, opacity: 1 }}
                                            transition={{ duration: 0.6, ease: EASE, delay: 0.15 + i * 0.05 }}
                                        >
                                            <span className="font-sans text-xs tracking-widest text-gold-300">{String(i + 1).padStart(2, '0')}</span>
                                            <span className="transition-[font-style,color] group-hover:text-rose-300 group-hover:italic">{item.label}</span>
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
                                    className="flex w-full items-center justify-center gap-2 rounded-full bg-rose-500 px-6 py-4 font-medium"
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
