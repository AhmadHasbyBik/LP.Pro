import { AnimatePresence, m } from 'framer-motion';
import { MessageCircle, Plus } from 'lucide-react';
import { useId, useState } from 'react';
import { trackWhatsapp } from '@/lib/analytics';
import { bagian, tr } from '@/lib/i18n';
import { cn, EASE, whatsappUrl } from '@/lib/utils';
import type { Faq as FaqItem, Site } from '@/types';
import { Aurora, Reveal, SectionLabel, WhatsappIcon, WordReveal } from './primitives';

function Item({ faq, open, onToggle, index }: { faq: FaqItem; open: boolean; onToggle: () => void; index: number }) {
    const id = useId();
    return (
        <Reveal as="li" delay={index * 0.05} className={cn('rounded-[1.75rem] px-5 transition-[background-color,box-shadow] duration-500 ease-soft sm:px-7', open ? 'glass' : 'bg-stone-100/80 hover:bg-white/70')}>
            <h3>
                <button
                    type="button"
                    id={`${id}-q`}
                    aria-expanded={open}
                    aria-controls={`${id}-a`}
                    onClick={onToggle}
                    className="group flex w-full items-start gap-4 py-5 text-left sm:gap-5 sm:py-6"
                >
                    <span className="mt-1 font-display text-sm text-rose-500 italic">{String(index + 1).padStart(2, '0')}</span>
                    <span className={cn('flex-1 text-[1.05rem] font-semibold tracking-tight transition-colors sm:text-lg', open ? 'text-stone-900' : 'text-stone-800 group-hover:text-rose-600')}>
                        {faq.question}
                    </span>
                    <span className={cn('mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border transition-all duration-500 ease-soft', open ? 'rotate-45 border-rose-500 bg-rose-500 text-stone-50' : 'border-stone-300 text-stone-700')}>
                        <Plus className="size-4" aria-hidden />
                    </span>
                </button>
            </h3>
            <AnimatePresence initial={false}>
                {open && (
                    <m.div
                        id={`${id}-a`}
                        role="region"
                        aria-labelledby={`${id}-q`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ height: { duration: 0.45, ease: EASE }, opacity: { duration: 0.3 } }}
                        className="overflow-hidden"
                    >
                        <p className="max-w-2xl pr-4 pb-6 pl-9 leading-relaxed text-pretty text-stone-600 sm:pr-12 sm:pl-10">{faq.answer}</p>
                    </m.div>
                )}
            </AnimatePresence>
        </Reveal>
    );
}

export function Faq({ faqs, site }: { faqs: FaqItem[]; site: Site }) {
    const [open, setOpen] = useState<number | null>(0);
    if (!faqs.length) return null;
    const wa = whatsappUrl(site.whatsappNumber, tr('Halo {0}, saya punya pertanyaan:', site.name));

    return (
        <section id="faq" aria-labelledby="faq-title" className="section-y relative overflow-hidden bg-stone-50">
            <Aurora className="opacity-50" />
            <div className="container-x relative z-[2] grid gap-14 lg:grid-cols-12">
                <div className="lg:col-span-4">
                    <div className="lg:sticky lg:top-32">
                        <SectionLabel index="08">FAQ</SectionLabel>
                        <WordReveal id="faq-title" text={tr('Yang sering ditanyakan sebelum perawatan pertama.')} highlight={tr('perawatan pertama.')} className="mt-6 font-display text-display-md text-stone-900" />
                        <Reveal delay={0.1} className="relative mt-8 overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-plum-800 to-plum-950 p-6 text-stone-50 shadow-[0_30px_60px_-30px_rgb(24_12_19/0.8)]">
                            <span aria-hidden className="aurora -top-16 -right-16 size-48 bg-rose-500/35" />
                            <p className="relative font-display text-xl">{tr('Pertanyaan Anda tidak ada di sini?')}</p>
                            <p className="relative mt-2 text-sm text-stone-300">{tr('Admin kami membalas di jam praktik. Untuk keluhan kulit, sertakan foto agar dokter bisa memberi arahan awal.')}</p>
                            {wa && (
                                <a href={wa} target="_blank" rel="noopener" onClick={() => trackWhatsapp('faq')} className="relative mt-5 inline-flex items-center gap-2 rounded-full bg-stone-50 px-4 py-2.5 text-sm font-semibold text-plum-900 transition-colors hover:bg-rose-100">
                                    <WhatsappIcon className="size-4" />{' '}{tr('Tanya langsung via WhatsApp')}
                                </a>
                            )}
                            {!wa && (
                                <a href={`#${bagian('kontak')}`} className="relative mt-5 inline-flex items-center gap-2 rounded-full bg-stone-50 px-4 py-2.5 text-sm font-semibold text-plum-900 transition-colors hover:bg-rose-100">
                                    <MessageCircle className="size-4" /> {tr('Hubungi kami')}
                                </a>
                            )}
                        </Reveal>
                    </div>
                </div>
                <ul className="space-y-3 lg:col-span-7 lg:col-start-6">
                    {faqs.map((faq, i) => (
                        <Item key={faq.id} faq={faq} index={i} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />
                    ))}
                </ul>
            </div>
        </section>
    );
}
