import { createInertiaApp } from '@inertiajs/react';
import { LazyMotion, MotionConfig } from 'framer-motion';
import { afterFirstPaint } from './lib/after-paint';

const loadMotionFeatures = () =>
    afterFirstPaint()
        .then(() => import('./lib/motion-features'))
        .then((mod) => mod.default);

const appName = import.meta.env.VITE_APP_NAME || 'Seruni Skin Clinic';

void createInertiaApp({
    // Judul & meta dirender server di app.blade.php; JS tidak menimpanya.
    title: (title) => (title ? `${title} — ${appName}` : appName),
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
        color: '#A9482A',
        showSpinner: false,
    },
});
