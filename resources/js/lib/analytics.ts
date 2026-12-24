/**
 * Event GA4. Aman dipanggil walau GA4 tidak aktif (ID kosong).
 */
export function track(event: string, params: Record<string, unknown> = {}): void {
    if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
    window.gtag('event', event, params);
}

export function trackWhatsapp(location: string, extra: Record<string, unknown> = {}): void {
    track('whatsapp_click', { location, ...extra });
}
