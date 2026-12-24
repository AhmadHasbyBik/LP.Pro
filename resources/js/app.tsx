import { createInertiaApp } from '@inertiajs/react';
import { LazyMotion, MotionConfig } from 'framer-motion';
import { afterFirstPaint } from './lib/after-paint';

const loadMotionFeatures = () =>
    afterFirstPaint()
        .then(() => import('./lib/motion-features'))
        .then((mod) => mod.default);

// Judul tab dirender server dari Pengaturan Situs (bisa diubah di admin). Jangan ditimpa
// nama dari .env saat build: nama itu ikut terkunci di JS dan bisa milik tema/klien lain.
const serverTitle = document.title;

void createInertiaApp({
    // Judul & meta dirender server di app.blade.php; JS tidak menimpanya.
    title: (title) => title || serverTitle,
    layout: () => null,
    strictMode: true,
    withApp(app) {
        // reducedMotion="user": animasi transform dimatikan otomatis
        // bila pengguna mengaktifkan prefers-reduced-motion.
        // LazyMotion + komponen `m`: fitur animasi dimuat async.
        return (
            <LazyMotion features={loadMotionFeatures} strict>
                <MotionConfig reducedMotion="user">{app}</MotionConfig>
            </LazyMotion>
        );
    },
    progress: {
        color: '#2E7553',
        showSpinner: false,
    },
});
