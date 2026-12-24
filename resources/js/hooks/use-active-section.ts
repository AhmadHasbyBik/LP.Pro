import { useEffect, useState } from 'react';

/**
 * Mengembalikan id section yang sedang paling dominan di layar.
 * `ready` diganti true setelah section di bawah hero selesai dirender.
 */
export function useActiveSection(ids: string[], ready = true): string | null {
    const [active, setActive] = useState<string | null>(null);

    useEffect(() => {
        const elements = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
        if (!elements.length) return;

        const visible = new Map<string, number>();
        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    visible.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
                }
                let best: string | null = null;
                let bestRatio = 0;
                for (const [id, ratio] of visible) {
                    if (ratio > bestRatio) {
                        best = id;
                        bestRatio = ratio;
                    }
                }
                setActive(best);
            },
            { rootMargin: '-35% 0px -50% 0px', threshold: [0, 0.01, 0.25, 0.5, 0.75, 1] },
        );

        elements.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, [ids, ready]);

    return active;
}
