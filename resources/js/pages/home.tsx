import { lazy, Suspense, useEffect, useState } from 'react';
import { FloatingActions } from '@/components/site/floating-actions';
import { Hero } from '@/components/site/hero';
import { Navbar } from '@/components/site/navbar';
import { afterFirstPaint } from '@/lib/after-paint';
import { bagian } from '@/lib/i18n';
import type { HomeProps } from '@/types';

// Section di bawah hero dimuat sebagai chunk terpisah (lihat below-fold.tsx).
const BelowFold = lazy(() => import('@/components/site/below-fold'));
const Footer = lazy(() => import('@/components/site/below-fold').then((mod) => ({ default: mod.Footer })));

export default function Home({ site, hero, ...content }: HomeProps) {
    const [sectionsReady, setSectionsReady] = useState(false);
    // Section bawah baru diminta setelah hero tergambar.
    const [showRest, setShowRest] = useState(false);
    useEffect(() => {
        let active = true;
        void afterFirstPaint().then(() => active && setShowRest(true));
        return () => {
            active = false;
        };
    }, []);
    const placeholder = <div className="min-h-svh" aria-hidden />;

    return (
        <>
            <Navbar site={site} sectionsReady={sectionsReady} />
            <main id={bagian('konten')}>
                {hero && <Hero hero={hero} site={site} services={content.services} stats={content.stats} />}
                {/* Placeholder setinggi layar selama chunk dimuat */}
                <Suspense fallback={placeholder}>
                    {showRest ? <BelowFold site={site} {...content} onReady={() => setSectionsReady(true)} /> : placeholder}
                </Suspense>
            </main>
            <Suspense fallback={null}>{showRest && <Footer site={site} services={content.services} />}</Suspense>
            <FloatingActions site={site} />
        </>
    );
}
