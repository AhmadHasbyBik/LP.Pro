export type ResponsiveImage = {
    src: string;
    srcset: string | null;
    width: number | null;
    height: number | null;
    alt: string;
};

export type Social = { key: string; label: string; url: string };

export type Site = {
    name: string;
    tagline: string | null;
    businessType: string | null;
    serviceArea: string | null;
    logo: ResponsiveImage | null;
    logoLight: ResponsiveImage | null;
    whatsapp: string | null;
    whatsappNumber: string | null;
    whatsappMessage: string;
    email: string | null;
    phone: string | null;
    address: string | null;
    city: string | null;
    openingHours: string | null;
    mapsUrl: string | null;
    mapsEmbedUrl: string | null;
    socials: Social[];
    about: {
        eyebrow: string | null;
        title: string | null;
        body: string | null;
        image: ResponsiveImage | null;
        imageSecondary: ResponsiveImage | null;
        values: { title: string; description?: string | null }[];
        foundedYear: string | null;
    };
    cta: { title: string | null; body: string | null; buttonLabel: string };
    footerNote: string | null;
    rating: { value: number; count: number | null } | null;
    ga4Id: string | null;
};

export type Hero = {
    eyebrow: string | null;
    title: string;
    highlight: string | null;
    subtitle: string | null;
    primaryCta: { label: string | null; url: string | null };
    secondaryCta: { label: string | null; url: string | null };
    image: ResponsiveImage | null;
    imageSecondary: ResponsiveImage | null;
    trust: { label: string | null; value: string | null };
};

export type Stat = {
    id: number;
    prefix: string | null;
    value: number;
    decimals: number;
    suffix: string | null;
    label: string;
    description: string | null;
};

export type Service = {
    id: number;
    slug: string;
    title: string;
    icon: string | null;
    summary: string | null;
    description: string | null;
    features: string[];
    priceFrom: number | null;
    priceUnit: string | null;
    priceNote: string | null;
    image: ResponsiveImage | null;
    featured: boolean;
};

export type ProcessStep = {
    id: number;
    title: string;
    description: string | null;
    duration: string | null;
};

export type PortfolioItem = {
    id: number;
    title: string;
    category: string;
    location: string | null;
    year: string | null;
    description: string | null;
    image: ResponsiveImage | null;
};

export type Testimonial = {
    id: number;
    name: string;
    role: string | null;
    quote: string;
    rating: number;
    project: string | null;
    avatar: ResponsiveImage | null;
};

export type Faq = { id: number; question: string; answer: string };

export type HomeProps = {
    site: Site;
    hero: Hero | null;
    stats: Stat[];
    services: Service[];
    process: ProcessStep[];
    portfolio: { categories: string[]; items: PortfolioItem[] };
    testimonials: Testimonial[];
    faqs: Faq[];
};
