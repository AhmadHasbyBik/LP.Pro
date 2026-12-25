import { useEffect } from 'react';
import type { HomeProps } from '@/types';
import { About } from './about';
import { Contact } from './contact';
import { Cta } from './cta';
import { Faq } from './faq';
import { Kpr } from './kpr';
import { Portfolio } from './portfolio';
import { Process } from './process';
import { Services } from './services';
import { SitePlan } from './siteplan';
import { Stats } from './stats';
import { Testimonials } from './testimonials';

/**
 * Semua section di bawah hero. Dimuat sebagai chunk terpisah supaya
 * hero bisa tampil lebih dulu (FCP/LCP cepat di HP), lalu sisanya
 * dirender sesaat kemudian — di luar layar, jadi tidak ada layout shift.
 */
export default function BelowFold({ site, stats, services, process, portfolio, testimonials, faqs, onReady }: Omit<HomeProps, 'hero'> & { onReady?: () => void }) {
    useEffect(() => {
        onReady?.();
        // Kunjungan langsung ke /#kontak dsb.: gulir setelah section-nya ada.
        const hash = decodeURIComponent(window.location.hash.slice(1));
        if (hash) document.getElementById(hash)?.scrollIntoView();
    }, []);

    return (
        <>
            <Stats stats={stats} site={site} />
            <About site={site} />
            <SitePlan services={services} portfolio={portfolio.items} site={site} />
            <Services services={services} site={site} />
            <Kpr services={services} site={site} />
            <Portfolio items={portfolio.items} categories={portfolio.categories} />
            <Process steps={process} />
            <Testimonials items={testimonials} site={site} />
            <Faq faqs={faqs} site={site} />
            <Cta site={site} />
            <Contact site={site} services={services} />
        </>
    );
}

export { Footer } from './footer';
