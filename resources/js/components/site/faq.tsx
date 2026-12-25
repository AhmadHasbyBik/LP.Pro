import { AnimatePresence, m } from 'framer-motion';
import { MessageCircle, Plus } from 'lucide-react';
import { useId, useState } from 'react';
import { trackWhatsapp } from '@/lib/analytics';
import { bagian, tr } from '@/lib/i18n';
import { cn, EASE, whatsappUrl } from '@/lib/utils';
import type { Faq as FaqItem, Site } from '@/types';
import { Reveal, SectionLabel, WhatsappIcon, WordReveal } from './primitives';

function Item({
    faq,
    open,
    onToggle,
    index,
}: {
    faq: FaqItem;
    open: boolean;
    onToggle: () => void;
    index: number;
}) {
    const id = useId();
    return (
        <Reveal
            as="li"
            delay={index * 0.05}
            className="border-b border-stone-300"
        >
            <h3>
                <button
                    type="button"
                    id={`${id}-q`}
                    aria-expanded={open}
                    aria-controls={`${id}-a`}
                    onClick={onToggle}
                    className="group flex w-full items-start gap-5 py-6 text-left"
                >
                    <span className="mt-1 font-display text-sm text-clay-500 italic">
                        {String(index + 1).padStart(2, '0')}
                    </span>
                    <span
                        className={cn(
                            'flex-1 text-lg font-medium tracking-tight transition-colors sm:text-xl',
                            open
                                ? 'text-stone-900'
                                : 'text-stone-800 group-hover:text-clay-600',
                        )}
                    >
                        {faq.question}
                    </span>
                    <span
                        className={cn(
                            'mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border transition-all duration-500 ease-soft',
                            open
                                ? 'rotate-45 border-clay-500 bg-clay-500 text-stone-50'
                                : 'border-stone-300 text-stone-700',
                        )}
                    >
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
                        transition={{
                            height: { duration: 0.45, ease: EASE },
                            opacity: { duration: 0.3 },
                        }}
                        className="overflow-hidden"
                    >
                        <p className="max-w-2xl pr-12 pb-7 pl-10 leading-relaxed text-pretty text-stone-600">
                            {faq.answer}
                        </p>
                    </m.div>
                )}
            </AnimatePresence>
        </Reveal>
    );
}

export function Faq({ faqs, site }: { faqs: FaqItem[]; site: Site }) {
    const [open, setOpen] = useState<number | null>(0);
    if (!faqs.length) return null;
    const wa = whatsappUrl(
        site.whatsappNumber,
        tr('Halo {0}, saya punya pertanyaan:', site.name),
    );

    return (
        <section
            id="faq"
            aria-labelledby="faq-title"
            className="bg-stone-50 section-y"
        >
            <div className="container-x grid gap-14 lg:grid-cols-12">
                <div className="lg:col-span-4">
                    <div className="lg:sticky lg:top-32">
                        <SectionLabel index="06">FAQ</SectionLabel>
                        <WordReveal
                            id="faq-title"
                            text={tr('Yang sering ditanyakan sebelum mulai.')}
                            highlight={tr('sebelum')}
                            className="mt-6 font-display text-display-md text-stone-900"
                        />
                        <Reveal
                            delay={0.1}
                            className="mt-8 rounded-[2px] bg-stone-100 p-6 ring-1 ring-stone-200"
                        >
                            <p className="font-medium text-stone-900">
                                {tr('Pertanyaan Anda tidak ada di sini?')}
                            </p>
                            <p className="mt-1 text-sm text-stone-600">
                                {tr('Tim kami membalas di jam kerja, biasanya kurang dari 1 jam.')}
                            </p>
                            {wa && (
                                <a
                                    href={wa}
                                    target="_blank"
                                    rel="noopener"
                                    onClick={() => trackWhatsapp('faq')}
                                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-clay-600 hover:text-clay-700"
                                >
                                    <WhatsappIcon className="size-4" />{' '}{tr('Tanya langsung via WhatsApp')}
                                </a>
                            )}
                            {!wa && (
                                <a href={`#${bagian('kontak')}`} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-clay-600 hover:text-clay-700">
                                    <MessageCircle className="size-4" /> {tr('Hubungi kami')}
                                </a>
                            )}
                        </Reveal>
                    </div>
                </div>
                <ul className="border-t border-stone-300 lg:col-span-7 lg:col-start-6">
                    {faqs.map((faq, i) => (
                        <Item
                            key={faq.id}
                            faq={faq}
                            index={i}
                            open={open === i}
                            onToggle={() => setOpen(open === i ? null : i)}
                        />
                    ))}
                </ul>
            </div>
        </section>
    );
}
