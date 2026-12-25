import { AnimatePresence, m } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { trackWhatsapp } from '@/lib/analytics';
import { tr } from '@/lib/i18n';
import { EASE, whatsappUrl } from '@/lib/utils';
import type { Site } from '@/types';
import { WhatsappIcon } from './primitives';

export function FloatingActions({ site }: { site: Site }) {
    const [visible, setVisible] = useState(false);
    const [showTop, setShowTop] = useState(false);
    const wa = whatsappUrl(site.whatsappNumber, site.whatsappMessage);

    useEffect(() => {
        const onScroll = () => {
            setVisible(window.scrollY > window.innerHeight * 0.6);
            setShowTop(window.scrollY > window.innerHeight * 1.5);
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    return (
        <div className="pointer-events-none fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
            <AnimatePresence>
                {showTop && (
                    <m.button
                        key="top"
                        type="button"
                        onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}
                        aria-label={tr('Kembali ke atas')}
                        className="pointer-events-auto grid size-11 place-items-center rounded-xl bg-stone-50/90 text-stone-900 shadow-lg ring-1 ring-stone-200 backdrop-blur transition-colors hover:bg-stone-50"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 12 }}
                        transition={{ duration: 0.35, ease: EASE }}
                    >
                        <ArrowUp className="size-5" aria-hidden />
                    </m.button>
                )}
                {wa && visible && (
                    <m.a
                        key="wa"
                        href={wa}
                        target="_blank"
                        rel="noopener"
                        onClick={() => trackWhatsapp('floating_button')}
                        aria-label={tr('Chat WhatsApp dengan {0}', site.name)}
                        className="group pointer-events-auto flex items-center gap-3 rounded-2xl bg-night-900 py-2 pr-2 pl-2 text-stone-50 shadow-[0_18px_40px_-14px_rgb(10_21_16/0.7)] sm:pl-5"
                        initial={{ opacity: 0, y: 16, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 16, scale: 0.9 }}
                        transition={{ duration: 0.45, ease: EASE }}
                    >
                        <span className="hidden text-sm font-semibold sm:inline">{tr('Tanya unit via WhatsApp')}</span>
                        <span className="relative grid size-11 place-items-center rounded-xl bg-[#25D366] text-night-950">
                            <span aria-hidden className="absolute inset-0 animate-ping rounded-xl bg-[#25D366]/40 [animation-duration:2.6s]" />
                            <WhatsappIcon className="relative size-5" />
                        </span>
                    </m.a>
                )}
            </AnimatePresence>
        </div>
    );
}
