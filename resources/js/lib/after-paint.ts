/**
 * Resolve setelah hero benar-benar tampil: menunggu event `load`, dua
 * requestAnimationFrame (frame sebelumnya sudah tergambar), lalu jeda singkat.
 * Dipakai untuk menunda pekerjaan non-kritis (section bawah, fitur animasi)
 * agar tidak bersaing dengan tampilnya hero di HP yang lambat. Animasi pembuka
 * hero memakai CSS, jadi tidak ikut tertunda.
 */
export function afterFirstPaint(): Promise<void> {
    if (typeof window === 'undefined') return Promise.resolve();

    const loaded =
        document.readyState === 'complete'
            ? Promise.resolve()
            : new Promise<void>((resolve) => window.addEventListener('load', () => resolve(), { once: true }));

    return loaded.then(
        () =>
            new Promise<void>((resolve) =>
                requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 200))),
            ),
    );
}
