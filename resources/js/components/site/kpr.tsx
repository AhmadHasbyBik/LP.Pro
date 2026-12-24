import { m } from 'framer-motion';
import { ArrowUpRight, Info } from 'lucide-react';
import { useEffect, useId, useMemo, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { track, trackWhatsapp } from '@/lib/analytics';
import { cicilanKpr, isUnitPrice, KPR_DEFAULT, KPR_LIMIT, PILIH_UNIT_EVENT } from '@/lib/kpr';
import { cn, EASE, formatHarga, formatRupiah, whatsappUrl } from '@/lib/utils';
import type { Service, Site } from '@/types';
import { Reveal, SectionLabel, WhatsappIcon, WordReveal } from './primitives';

/** Batas cicilan yang umum dipakai bank: sekitar 1/3 penghasilan bersih. */
const RASIO_CICILAN = 1 / 3;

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

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
    return (
        <div className="flex items-baseline justify-between gap-4 py-2.5">
            <dt className="text-sm text-stone-400">{label}</dt>
            <dd className={cn('text-right tabular-nums', strong ? 'font-bold text-stone-50' : 'font-medium text-stone-200')}>{value}</dd>
        </div>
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
    const porsiPokok = totalBayar > 0 ? (pokok / totalBayar) * 100 : 100;
    const bulat = (n: number) => formatRupiah(Math.round(n / 1000) * 1000);

    const pesan = [
        `Halo ${site.name}, saya sudah mencoba simulasi KPR di situs:`,
        `• Unit: *${unit.title}* (${formatHarga(harga)})`,
        `• DP ${dp}% (${formatRupiah(uangMuka)}), tenor ${tenor} tahun, bunga ${bunga.toLocaleString('id-ID')}%`,
        `• Perkiraan cicilan: *${bulat(cicilan)}/bulan*`,
        'Boleh dibantu cek kelayakan KPR dan unit yang tersedia?',
    ].join('\n');
    const wa = whatsappUrl(site.whatsappNumber, pesan);

    return (
        <section id="simulasi" aria-labelledby="simulasi-title" className="section-y relative bg-stone-100">
            <div className="container-x">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
                    <div className="lg:col-span-7">
                        <SectionLabel index="03">Simulasi KPR</SectionLabel>
                        <WordReveal id="simulasi-title" text="Hitung cicilannya dulu, baru putuskan dengan tenang." highlight="tenang." className="mt-6 font-display text-display-md text-stone-900" />
                    </div>
                    <Reveal className="lg:col-span-4 lg:col-start-9" delay={0.1}>
                        <p className="text-stone-600">Geser uang muka, tenor, dan bunga untuk melihat perkiraan cicilan per bulan. Tim kami bantu cek kelayakan KPR ke beberapa bank rekanan, gratis.</p>
                    </Reveal>
                </div>

                <div className="mt-12 grid gap-5 lg:mt-16 lg:grid-cols-12">
                    {/* Masukan */}
                    <Reveal className="rounded-[1.75rem] bg-stone-50 p-6 ring-1 ring-stone-200 sm:p-9 lg:col-span-7">
                        <fieldset>
                            <legend className="text-sm font-semibold text-stone-800">Tipe unit</legend>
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
                            <Control label="Uang muka (DP)" value={`${dp}% · ${formatHarga(uangMuka)}`} htmlFor={ids.dp}>
                                <input
                                    id={ids.dp}
                                    type="range"
                                    min={KPR_LIMIT.dp.min}
                                    max={KPR_LIMIT.dp.max}
                                    step={KPR_LIMIT.dp.step}
                                    value={dp}
                                    onChange={(e) => setDp(Number(e.target.value))}
                                    aria-valuetext={`${dp} persen, ${formatRupiah(uangMuka)}`}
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
                                    <legend className="text-sm font-semibold text-stone-800">Tenor</legend>
                                    <span className="text-sm font-bold text-pine-700 tabular-nums">{tenor} tahun</span>
                                </div>
                                <div className="mt-3 grid grid-cols-5 gap-1.5 rounded-xl bg-stone-100 p-1.5 ring-1 ring-stone-200">
                                    {KPR_LIMIT.tenor.map((t) => (
                                        <label key={t} className="relative cursor-pointer rounded-lg py-2 text-center text-sm font-semibold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-pine-500">
                                            <input type="radio" name="kpr-tenor" value={t} checked={tenor === t} onChange={() => setTenor(t)} className="sr-only" />
                                            {tenor === t && <m.span layoutId="tenor-pill" className="absolute inset-0 rounded-lg bg-night-900" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                                            <span className={cn('relative transition-colors', tenor === t ? 'text-stone-50' : 'text-stone-600')}>
                                                {t}
                                                <span className="hidden sm:inline"> th</span>
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </fieldset>

                            <Control label="Bunga per tahun (fixed)" value={`${bunga.toLocaleString('id-ID')}%`} htmlFor={ids.bunga}>
                                <input
                                    id={ids.bunga}
                                    type="range"
                                    min={KPR_LIMIT.bunga.min}
                                    max={KPR_LIMIT.bunga.max}
                                    step={KPR_LIMIT.bunga.step}
                                    value={bunga}
                                    onChange={(e) => setBunga(Number(e.target.value))}
                                    aria-valuetext={`${bunga.toLocaleString('id-ID')} persen per tahun`}
                                    className="range-pine w-full"
                                    style={{ '--fill': `${((bunga - KPR_LIMIT.bunga.min) / (KPR_LIMIT.bunga.max - KPR_LIMIT.bunga.min)) * 100}%` } as CSSProperties}
                                />
                                <div className="mt-2 flex justify-between text-xs text-stone-500">
                                    <span>{KPR_LIMIT.bunga.min}%</span>
                                    <span>{KPR_LIMIT.bunga.max}%</span>
                                </div>
                            </Control>
                        </div>
                    </Reveal>

                    {/* Hasil */}
                    <Reveal delay={0.1} className="siteplan-light flex flex-col rounded-[1.75rem] bg-night-900 p-6 text-stone-50 sm:p-9 lg:col-span-5">
                        <p className="text-xs font-semibold tracking-[0.16em] text-sun-300 uppercase">Perkiraan cicilan</p>
                        <p className="mt-3 text-[clamp(2.5rem,1.8rem+2.6vw,3.75rem)] leading-none font-bold tracking-[-0.05em] tabular-nums" aria-live="polite">
                            {bulat(cicilan)}
                            <span className="ml-1 text-base font-medium tracking-normal text-stone-400">/bulan</span>
                        </p>
                        <p className="mt-2 text-sm text-stone-400">
                            selama {tenor} tahun · {unit.title}
                        </p>

                        {/* Komposisi total pembayaran: pokok vs bunga */}
                        <div className="mt-8">
                            <div className="flex h-2.5 overflow-hidden rounded-full bg-stone-50/10" aria-hidden>
                                <m.span className="h-full bg-pine-400" animate={{ width: `${porsiPokok}%` }} transition={{ duration: 0.6, ease: EASE }} />
                                <span className="h-full flex-1 bg-sun-400" />
                            </div>
                            <div className="mt-2.5 flex justify-between text-xs text-stone-400">
                                <span className="flex items-center gap-1.5">
                                    <span className="size-2 rounded-full bg-pine-400" aria-hidden /> Pokok {formatHarga(pokok)}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <span className="size-2 rounded-full bg-sun-400" aria-hidden /> Bunga {formatHarga(totalBunga)}
                                </span>
                            </div>
                        </div>

                        <dl className="mt-6 divide-y divide-stone-50/10 border-y border-stone-50/10">
                            <Row label="Harga unit" value={formatRupiah(harga)} />
                            <Row label={`Uang muka ${dp}%`} value={formatRupiah(uangMuka)} />
                            <Row label="Pokok pinjaman" value={formatRupiah(pokok)} strong />
                            <Row label="Penghasilan disarankan" value={`≥ ${bulat(penghasilan)}/bln`} />
                        </dl>

                        <a
                            href={wa ?? '#kontak'}
                            target={wa ? '_blank' : undefined}
                            rel="noopener"
                            onClick={() => {
                                track('kpr_simulation', { unit: unit.title, dp, tenor, bunga });
                                if (wa) trackWhatsapp('kpr_simulation', { unit: unit.title });
                            }}
                            className="group mt-8 inline-flex items-center justify-center gap-3 rounded-2xl bg-sun-400 py-3 pr-3 pl-5 font-semibold text-night-950 transition-colors hover:bg-sun-300"
                        >
                            <WhatsappIcon className="size-5" />
                            Cek kelayakan KPR saya
                            <span className="grid size-8 place-items-center rounded-xl bg-night-950 text-sun-300 transition-transform duration-500 ease-soft group-hover:rotate-45">
                                <ArrowUpRight className="size-4" aria-hidden />
                            </span>
                        </a>
                        <p className="mt-5 flex gap-2 text-xs leading-relaxed text-stone-400">
                            <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                            Simulasi bunga tetap (anuitas), belum termasuk biaya provisi, notaris, asuransi, dan BPHTB. Angka akhir mengikuti persetujuan bank.
                        </p>
                    </Reveal>
                </div>
            </div>
        </section>
    );
}
