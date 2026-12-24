declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            flash: { contact?: string | null };
            [key: string]: unknown;
        };
    }
}

declare global {
    interface Window {
        gtag?: (...args: unknown[]) => void;
        dataLayer?: unknown[];
    }
}

export {};
