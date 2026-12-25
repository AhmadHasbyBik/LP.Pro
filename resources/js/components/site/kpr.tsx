import { m } from 'framer-motion';
import { ArrowUpRight, Info } from 'lucide-react';
import { useEffect, useId, useMemo, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { track, trackWhatsapp } from '@/lib/analytics';
import { cicilanKpr, isUnitPrice, jadwalTahunan, KPR_DEFAULT, KPR_LIMIT, PILIH_UNIT_EVENT, roundCicilan } from '@/lib/kpr';
import { isiFormulir } from '@/lib/isi-formulir';
import { bagian, INGGRIS, LOKAL, tr } from '@/lib/i18n';
import { cn, EASE, formatHarga, formatUang, whatsappUrl } from '@/lib/utils';
import type { Service, Site } from '@/types';
import { AnimatedNumber, Reveal, SectionLabel, IkonTanya, WordReveal } from './primitives';

/** Batas cicilan yang umum dipakai bank: sekitar 1/3 penghasilan bersih (28% penghasilan kotor pada edisi Inggris). */
const RASIO_CICILAN = INGGRIS ? 0.28 : 1 / 3;

/** Angka di panel hasil dibulatkan ke ribuan rupiah atau dolar penuh. */
const LANGKAH = INGGRIS ? 1 : 1000;

function Control({ label, value, children, htmlFor }: { label: string; value: ReactNode; children: ReactNode; htmlFor?: string }) {
    return (
        <div>
            <div className="flex items-baseline justify-between gap-4">
                <label htmlFor={htmlFor} className="text-sm font-semibold text-stone-800">
                    {label}
                </label>
                <span className="text-sm font-bold text-pine-700 tabular-nums">{value}</span>
            </div>
            <div className="mt-3">{children}</div>
        </div>
    );
}

function Row({ label, value, format = formatUang, prefix = '', suffix = '', strong = false }: { label: string; value: number; format?: (n: number) => string; prefix?: string; suffix?: string; strong?: boolean }) {
    return (
        <div className="flex items-baseline justify-between gap-4 py-2.5">
            <dt className="text-sm text-stone-400">{label}</dt>
            <dd className={cn('text-right tabular-nums', strong ? 'font-bold text-stone-50' : 'font-medium text-stone-200')}>
                {prefix}
                <AnimatedNumber value={value} format={format} />
                {suffix}
            </dd>
        </div>
    );
}

/** Total yang dibayar selama masa KPR: uang muka + pokok + bunga. */
function TotalCost({ uangMuka, pokok, bunga }: { uangMuka: number; pokok: number; bunga: number }) {
    const total = uangMuka + pokok + bunga || 1;
    const parts = [
        { key: 'dp', label: tr('Uang muka'), value: uangMuka, color: '#45413a' },
        { key: 'pokok', label: tr('Pokok'), value: pokok, color: SERI.pokok },
        { key: 'bunga', label: tr('Bunga'), value: bunga, color: SERI.bunga },
    ];
    return (
        <div className="mt-10 rounded-2xl bg-stone-100 p-5 ring-1 ring-stone-200 lg:mt-auto">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-semibold text-stone-800">{tr('Total yang dibayar sampai lunas')}</p>
                <p className="text-xl font-bold tracking-[-0.03em] text-stone-900">
                    <AnimatedNumber value={total} format={(n) => formatHarga(INGGRIS ? Math.round(n) : n)} />
                </p>
            </div>
            <div className="mt-4 flex h-3 gap-[2px] overflow-hidden rounded-full" aria-hidden>
                {parts.map((p) => (
                    <m.span key={p.key} className="block h-full first:rounded-l-full last:rounded-r-full" style={{ backgroundColor: p.color }} initial={false} animate={{ width: `${(p.value / total) * 100}%` }} transition={{ duration: 0.6, ease: EASE }} />
                ))}
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-stone-600">
                {parts.map((p) => (
                    <li key={p.key} className="flex items-center gap-1.5">
                        <span className="size-2.5 rounded-[3px]" style={{ backgroundColor: p.color }} aria-hidden />
                        {p.label} <strong className="font-semibold text-stone-900 tabular-nums">{formatHarga(roundCicilan(p.value))}</strong>
                        <span className="text-stone-500 tabular-nums">({Math.round((p.value / total) * 100)}%)</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

/** Warna seri grafik (lolos uji beda warna & buta warna di latar gelap). */
const SERI = { pokok: '#258a55', bunga: '#cf8f2a' };

/**
 * Grafik batang bertumpuk: berapa bagian cicilan tiap tahun yang membayar
 * pokok vs bunga. Arahkan kursor / ketuk batang untuk melihat angkanya.
 */
function YearlyChart({ pokok, bunga, tenor }: { pokok: number; bunga: number; tenor: number }) {
    const data = useMemo(() => jadwalTahunan(pokok, bunga, tenor), [pokok, bunga, tenor]);
    const [hover, setHover] = useState<number | null>(null);
    const shown = data[Math.min(hover ?? 0, data.length - 1)];
    if (!data.length || !shown) return null;
    const total = shown.pokok + shown.bunga || 1;
    const rp = (n: number) => formatHarga(roundCicilan(n));

    return (
        <figure className="mt-8">
            <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span className="text-xs font-semibold tracking-[0.14em] text-stone-400 uppercase">{tr('Porsi cicilan per tahun')}</span>
                <span className="text-xs text-stone-300 tabular-nums" aria-live="polite">
                    {tr('Tahun')}{' '}{shown.tahun}{tr(': pokok')}{' '}<strong className="font-semibold text-stone-50">{Math.round((shown.pokok / total) * 100)}%</strong>{' '}{tr('· bunga')}{' '}
                    <strong className="font-semibold text-stone-50">{Math.round((shown.bunga / total) * 100)}%</strong>
                </span>
            </figcaption>
            <div className="mt-3 flex h-28 items-stretch gap-[2px]" onPointerLeave={() => setHover(null)} aria-hidden>
                {data.map((d, i) => {
                    const pBunga = (d.bunga / (d.pokok + d.bunga || 1)) * 100;
                    const active = (hover ?? 0) === i;
                    return (
                        <div
                            key={d.tahun}
                            onPointerEnter={() => setHover(i)}
                            onPointerDown={() => setHover(i)}
                            className={cn('flex flex-1 cursor-crosshair flex-col gap-[2px] transition-opacity duration-200', hover !== null && !active && 'opacity-45')}
                        >
                            <m.span
                                className="block rounded-t-[4px]"
                                style={{ backgroundColor: SERI.bunga }}
                                initial={false}
                                animate={{ height: `${pBunga}%` }}
                                transition={{ duration: 0.6, ease: EASE, delay: i * 0.012 }}
                            />
                            <span className="block flex-1" style={{ backgroundColor: SERI.pokok }} />
                        </div>
                    );
                })}
            </div>
            <div className="mt-2 flex justify-between text-[0.7rem] text-stone-500 tabular-nums" aria-hidden>
                <span>{tr('Tahun 1')}</span>
                <span>{tr('Tahun')}{' '}{tenor}</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-stone-300">
                <span className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-[3px]" style={{ backgroundColor: SERI.pokok }} aria-hidden />{' '}{tr('Pokok')}{' '}{rp(shown.pokok)}{' '}{tr('di tahun')}{' '}{shown.tahun}
                </span>
                <span className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-[3px]" style={{ backgroundColor: SERI.bunga }} aria-hidden />{' '}{tr('Bunga')}{' '}{rp(shown.bunga)}
                </span>
            </div>
            {/* Versi tabel untuk pembaca layar */}
            <table className="sr-only">
                <caption>{tr('Rincian pembayaran per tahun')}</caption>
                <thead>
                    <tr>
                        <th scope="col">{tr('Tahun')}</th>
                        <th scope="col">{tr('Pokok')}</th>
                        <th scope="col">{tr('Bunga')}</th>
                    </tr>
                </thead>
                <tbody>
                    {data.map((d) => (
                        <tr key={d.tahun}>
                            <th scope="row">{d.tahun}</th>
                            <td>{formatUang(Math.round(d.pokok))}</td>
                            <td>{formatUang(Math.round(d.bunga))}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </figure>
    );
}

export function Kpr({ services, site }: { services: Service[]; site: Site }) {
    const units = useMemo(() => services.filter(isUnitPrice), [services]);
    const [unitId, setUnitId] = useState<number | null>(() => (units.find((u) => u.featured) ?? units[0])?.id ?? null);
    const [dp, setDp] = useState<number>(KPR_DEFAULT.dp);
    const [tenor, setTenor] = useState<number>(KPR_DEFAULT.tenor);
    const [bunga, setBunga] = useState<number>(KPR_DEFAULT.bunga);
    const ids = { dp: useId(), bunga: useId() };

    // Dipicu tombol "Simulasi" di kartu tipe unit.
    useEffect(() => {
        const onPick = (e: Event) => {
            const id = (e as CustomEvent<number>).detail;
            if (units.some((u) => u.id === id)) setUnitId(id);
        };
        window.addEventListener(PILIH_UNIT_EVENT, onPick);
        return () => window.removeEventListener(PILIH_UNIT_EVENT, onPick);
    }, [units]);

    const unit = units.find((u) => u.id === unitId) ?? units[0];
    if (!unit?.priceFrom) return null;

    const harga = unit.priceFrom;
    const uangMuka = Math.round((harga * dp) / 100);
    const pokok = harga - uangMuka;
    const cicilan = cicilanKpr(pokok, bunga, tenor);
    const totalBayar = cicilan * tenor * 12;
    const totalBunga = Math.max(0, totalBayar - pokok);
    const penghasilan = cicilan / RASIO_CICILAN;
    const bulat = (n: number) => formatUang(roundCicilan(n, LANGKAH));

    const pesan = [
        tr('Halo {0}, saya sudah mencoba simulasi KPR di situs:', site.name),
        tr('• Unit: *{0}* ({1})', unit.title, formatHarga(harga)),
        tr('• DP {0}% ({1}), tenor {2} tahun, bunga {3}%', dp, formatUang(uangMuka), tenor, bunga.toLocaleString(LOKAL)),
        tr('• Perkiraan cicilan: *{0}/bulan*', bulat(cicilan)),
        tr('Boleh dibantu cek kelayakan KPR dan unit yang tersedia?'),
    ].join('\n');
    const wa = whatsappUrl(site.whatsappNumber, pesan);

    return (
        <section id={bagian('simulasi')} aria-labelledby="simulasi-title" className="section-y relative bg-stone-100">
            <div className="container-x">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
                    <div className="lg:col-span-7">
                        <SectionLabel index="04">{tr('Simulasi KPR')}</SectionLabel>
                        <WordReveal id="simulasi-title" text={tr('Hitung cicilannya dulu, baru putuskan dengan tenang.')} highlight={tr('tenang.')} className="mt-6 font-display text-display-md text-stone-900" />
                    </div>
                    <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.1}>
                        <p className="text-stone-600">{tr('Geser uang muka, tenor, dan bunga untuk melihat perkiraan cicilan per bulan. Tim kami bantu cek kelayakan KPR ke beberapa bank rekanan, gratis.')}</p>
                    </Reveal>
                </div>

                <div className="mt-12 grid gap-5 lg:mt-16 lg:grid-cols-12">
                    {/* Masukan */}
                    <Reveal className="flex flex-col rounded-[1.75rem] bg-stone-50 p-6 ring-1 ring-stone-200 sm:p-9 lg:col-span-7">
                        <fieldset>
                            <legend className="text-sm font-semibold text-stone-800">{tr('Tipe unit')}</legend>
                            <div className="mt-3 grid gap-2 sm:grid-cols-2">
                                {units.map((u) => {
                                    const active = u.id === unit.id;
                                    return (
                                        <label
                                            key={u.id}
                                            className={cn(
                                                'relative flex cursor-pointer items-center justify-between gap-3 rounded-xl px-4 py-3.5 ring-1 transition-colors duration-300 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-pine-500',
                                                active ? 'bg-pine-600 text-stone-50 ring-pine-600' : 'bg-stone-100 text-stone-800 ring-stone-200 hover:ring-stone-300',
                                            )}
                                        >
                                            <input type="radio" name="kpr-unit" value={u.id} checked={active} onChange={() => setUnitId(u.id)} className="sr-only" />
                                            <span className="min-w-0 truncate text-sm font-semibold">{u.title}</span>
                                            <span className={cn('shrink-0 text-sm font-bold tabular-nums', active ? 'text-sun-300' : 'text-stone-900')}>{formatHarga(u.priceFrom ?? 0)}</span>
                                        </label>
                                    );
                                })}
                            </div>
                        </fieldset>

                        <div className="mt-9 grid gap-9">
                            <Control label={tr('Uang muka (DP)')} value={`${dp}% · ${formatHarga(uangMuka)}`} htmlFor={ids.dp}>
                                <input
                                    id={ids.dp}
                                    type="range"
                                    min={KPR_LIMIT.dp.min}
                                    max={KPR_LIMIT.dp.max}
                                    step={KPR_LIMIT.dp.step}
                                    value={dp}
                                    onChange={(e) => setDp(Number(e.target.value))}
                                    aria-valuetext={tr('{0} persen, {1}', dp, formatUang(uangMuka))}
                                    className="range-pine w-full"
                                    style={{ '--fill': `${((dp - KPR_LIMIT.dp.min) / (KPR_LIMIT.dp.max - KPR_LIMIT.dp.min)) * 100}%` } as CSSProperties}
                                />
                                <div className="mt-2 flex justify-between text-xs text-stone-500">
                                    <span>{KPR_LIMIT.dp.min}%</span>
                                    <span>{KPR_LIMIT.dp.max}%</span>
                                </div>
                            </Control>

                            <fieldset>
                                <div className="flex items-baseline justify-between gap-4">
                                    <legend className="text-sm font-semibold text-stone-800">{tr('Tenor')}</legend>
                                    <span className="text-sm font-bold text-pine-700 tabular-nums">{tenor}{' '}{tr('tahun')}</span>
                                </div>
                                <div className="mt-3 grid grid-cols-5 gap-1.5 rounded-xl bg-stone-100 p-1.5 ring-1 ring-stone-200">
                                    {KPR_LIMIT.tenor.map((t) => (
                                        <label key={t} className="relative cursor-pointer rounded-lg py-2 text-center text-sm font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-pine-500">
                                            <input type="radio" name="kpr-tenor" value={t} checked={tenor === t} onChange={() => setTenor(t)} className="sr-only" />
                                            {tenor === t && <m.span layoutId="tenor-pill" className="absolute inset-0 rounded-lg bg-night-900" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                                            <span className={cn('relative transition-colors', tenor === t ? 'text-stone-50' : 'text-stone-600')}>
                                                {t}
                                                <span className="hidden sm:inline">{' '}{tr('th')}</span>
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </fieldset>

                            <Control label={tr('Bunga per tahun (fixed)')} value={`${bunga.toLocaleString(LOKAL)}%`} htmlFor={ids.bunga}>
                                <input
                                    id={ids.bunga}
                                    type="range"
                                    min={KPR_LIMIT.bunga.min}
                                    max={KPR_LIMIT.bunga.max}
                                    step={KPR_LIMIT.bunga.step}
                                    value={bunga}
                                    onChange={(e) => setBunga(Number(e.target.value))}
                                    aria-valuetext={tr('{0} persen per tahun', bunga.toLocaleString(LOKAL))}
                                    className="range-pine w-full"
                                    style={{ '--fill': `${((bunga - KPR_LIMIT.bunga.min) / (KPR_LIMIT.bunga.max - KPR_LIMIT.bunga.min)) * 100}%` } as CSSProperties}
                                />
                                <div className="mt-2 flex justify-between text-xs text-stone-500">
                                    <span>{KPR_LIMIT.bunga.min}%</span>
                                    <span>{KPR_LIMIT.bunga.max}%</span>
                                </div>
                            </Control>
                        </div>
                        <TotalCost uangMuka={uangMuka} pokok={pokok} bunga={totalBunga} />
                    </Reveal>

                    {/* Hasil */}
                    <Reveal delay={0.1} className="siteplan-light flex flex-col rounded-[1.75rem] bg-night-900 p-6 text-stone-50 sm:p-9 lg:col-span-5">
                        <p className="text-xs font-semibold tracking-[0.16em] text-sun-300 uppercase">{tr('Perkiraan cicilan')}</p>
                        <p className="mt-3 text-[clamp(2.5rem,1.8rem+2.6vw,3.75rem)] leading-none font-bold tracking-[-0.05em] tabular-nums" aria-live="polite">
                            <AnimatedNumber value={roundCicilan(cicilan, LANGKAH)} format={formatUang} />
                            <span className="ml-1 text-base font-medium tracking-normal text-stone-400">{tr('/bulan')}</span>
                        </p>
                        <p className="mt-2 text-sm text-stone-400">
                            {tr('selama')}{' '}{tenor}{' '}{tr('tahun ·')}{' '}{unit.title}
                        </p>

                        <YearlyChart pokok={pokok} bunga={bunga} tenor={tenor} />

                        <dl className="mt-6 divide-y divide-stone-50/10 border-y border-stone-50/10">
                            <Row label={tr('Harga unit')} value={harga} />
                            <Row label={tr('Uang muka {0}%', dp)} value={uangMuka} />
                            <Row label={tr('Pokok pinjaman')} value={pokok} strong />
                            <Row label={tr('Total bunga')} value={INGGRIS ? Math.round(totalBunga) : totalBunga} format={formatHarga} />
                            <Row label={tr('Penghasilan disarankan')} value={INGGRIS ? roundCicilan(penghasilan, 100) : roundCicilan(penghasilan, LANGKAH)} prefix="≥ " suffix={tr('/bln')} />
                        </dl>

                        <a
                            href={wa ?? `#${bagian('kontak')}`}
                            target={wa ? '_blank' : undefined}
                            rel="noopener"
                            onClick={() => {
                                track('kpr_simulation', { unit: unit.title, dp, tenor, bunga });
                                if (wa) trackWhatsapp('kpr_simulation', { unit: unit.title });
                                else isiFormulir({ service: unit.title, message: pesan });
                            }}
                            className="group mt-8 inline-flex items-center justify-center gap-3 rounded-2xl bg-sun-400 py-3 pr-3 pl-5 font-semibold text-night-950 transition-colors hover:bg-sun-300"
                        >
                            <IkonTanya wa={!!wa} className="size-5" />
                            {tr('Cek kelayakan KPR saya')}
                            <span className="grid size-8 place-items-center rounded-xl bg-night-950 text-sun-300 transition-transform duration-500 ease-soft group-hover:rotate-45">
                                <ArrowUpRight className="size-4" aria-hidden />
                            </span>
                        </a>
                        <p className="mt-5 flex gap-2 text-xs leading-relaxed text-stone-400">
                            <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                            {tr('Simulasi bunga tetap (anuitas), belum termasuk biaya provisi, notaris, asuransi, dan BPHTB. Angka akhir mengikuti persetujuan bank.')}
                        </p>
                    </Reveal>
                </div>
            </div>
        </section>
    );
}
