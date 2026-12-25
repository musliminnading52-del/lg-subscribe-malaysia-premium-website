"use client";
import { t } from "@/lib/i18n";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Photo from "./Photo";
import { bySlug, categoryName, describe, offerLabel, models, size, variants, rm, serviceLabel, best, wa } from "@/lib/catalog";
import { OFFERS, periods, schedule, terms, type Plan, type Term } from "@/lib/pricing";

export type Item = { slug: string; plan: Plan; qty: number };

export default function Calculator({ cart, onChange, onAdd }: { cart: Item[]; onChange: (c: Item[]) => void; onAdd: (slug: string) => void }) {
  const units = cart.reduce((n, i) => n + i.qty, 0);
  const [query, setQuery] = useState("");
  const rentable = models.filter((p) => p.plans.length && variants(p).some((v) => `${v.name} ${v.model} ${categoryName(v.category)}`.toLowerCase().includes(query.trim().toLowerCase())));

  // Combo price needs two or more units; an expired or unavailable plan falls back to the normal price.
  const lines = cart.map((item) => {
    const product = bySlug(item.slug)!;
    const usable = (plan: Plan) => (plan.offer === "combo" && units < 2 ? null : schedule(product.plans, plan));
    let plan = item.plan;
    let segments = usable(plan);
    if (!segments) { plan = { ...plan, offer: "normal" }; segments = usable(plan); }
    if (!segments) ({ plan, segments } = best(product)!);
    return { ...item, product, plan, segments: segments!, usable };
  });
  const timeline = periods(lines);
  const peak = Math.max(1, ...timeline.map((p) => p.total));
  const months = timeline.at(-1)?.to ?? 0;

  const set = (slug: string, patch: Partial<Item>) => onChange(cart.map((i) => (i.slug === slug ? { ...i, ...patch } : i)));
  const setPlan = (line: (typeof lines)[number], patch: Partial<Plan>) => {
    const next = { ...line.plan, ...patch };
    const available = terms(line.product.plans, next.service);
    if (!available.includes(next.term)) next.term = available[0];
    if (!line.usable(next)) next.offer = "normal";
    set(line.slug, { plan: next });
  };

  const range = (p: { from: number; to: number }) => (p.from === p.to ? t("Bulan {a}", { a: p.from }) : t("Bulan {a}–{b}", { a: p.from, b: p.to }));
  const message = wa(
    `${t("Assalammualaikum, saya berminat dengan combo LG Subscribe.")}\n${t("Selected Products:")}\n${lines
      .map((l, i) => `${i + 1}. ${l.product.name} (${l.product.model}) x${l.qty}: ${describe(l.segments)} [${t("{n} tahun", { n: l.plan.term })}, ${serviceLabel(l.plan.service)}, ${t(offerLabel[l.plan.offer])}]`)
      .join("\n")}\n${t("Estimated Monthly Total:")}\n${timeline.map((p) => `${range(p)}: ${rm(p.total)}`).join("\n")}\n${t("Boleh bantu saya untuk penerangan lanjut?")}`,
  );

  return (
    <section id="calculator" className="bg-mist py-24">
      <div className="wrap">
        <h2 className="h2">{t("Your selected combo")}</h2>
        <p className="mt-3 max-w-2xl text-graphite">{t("Tambah produk, pilih plan, dan lihat jumlah bulanan untuk setiap tempoh kontrak.")}</p>

        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Cari produk, model atau kategori")} aria-label={t("Cari produk untuk combo")} className="field mt-8 w-full max-w-sm" />
        {rentable.length === 0 && <p className="mt-3">{t("Tiada produk sewa sepadan dengan carian itu.")}</p>}
        <div className="mt-3 flex gap-3 overflow-x-auto pb-3" data-lenis-prevent-horizontal aria-label="Tambah produk ke combo">
          {rentable.map((p) => (
            <button key={p.slug} onClick={() => onAdd(p.slug)} className="rounded-2xl bg-white w-36 shrink-0 cursor-pointer p-3 text-left hover:outline-2 hover:outline-red">
              <span className="block rounded-lg bg-white p-1"><Photo src={p.images[0]} alt="" className="mx-auto h-20 w-full object-contain" /></span>
              <span className="mt-2 line-clamp-2 block text-xs font-bold">{p.name}</span>
              <span className="block truncate text-[11px] text-graphite">{p.model.split(".")[0]}</span>
              <span className="block truncate text-[11px] font-bold">{size(p)[0]}</span>
              <span className="text-xs text-graphite">{t("dari {a}", { a: rm(best(p)!.segments[0].amount) })}</span>
              <span className="mt-1 block text-xs font-bold text-red">{t("Tambah")}</span>
            </button>
          ))}
        </div>

        <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1.25fr_1fr]">
          <div className="space-y-3">
            {lines.length === 0 && <p className="rounded-2xl bg-white p-8 text-lg">{t("Belum ada produk. Tekan Tambah pada mana-mana produk di atas untuk mula mengira.")}</p>}
            <AnimatePresence initial={false}>
              {lines.map((l) => (
                <motion.div key={l.slug} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -30 }} className="rounded-2xl bg-white flex gap-4 p-4">
                  <Photo src={l.product.images[0]} alt="" className="size-20 shrink-0 rounded-lg bg-white object-contain sm:size-24" />
                  <div className="min-w-0 flex-1">
                    <p className="font-extrabold leading-tight">{l.product.name}</p>
                    <p className="text-xs text-graphite">{l.product.model}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <select aria-label={`${t("Tempoh kontrak")} ${l.product.name}`} className="field !min-h-9 !text-sm" value={l.plan.term} onChange={(e) => setPlan(l, { term: Number(e.target.value) as Term })}>
                        {terms(l.product.plans, l.plan.service).map((n) => <option key={n} value={n}>{t("{n} tahun", { n })}</option>)}
                      </select>
                      <select aria-label={`${t("Jenis servis")} ${l.product.name}`} className="field !min-h-9 max-w-full !text-sm" value={l.plan.service} onChange={(e) => setPlan(l, { service: e.target.value })}>
                        {l.product.plans.filter((s) => terms(l.product.plans, s.service).length).map((s) => <option key={s.service} value={s.service}>{serviceLabel(s.service)}</option>)}
                      </select>
                      <select aria-label={`${t("Tawaran")} ${l.product.name}`} className="field !min-h-9 !text-sm" value={l.plan.offer} onChange={(e) => setPlan(l, { offer: e.target.value as Plan["offer"] })}>
                        {OFFERS.filter((offer) => l.usable({ ...l.plan, offer })).map((offer) => <option key={offer} value={offer}>{t(offerLabel[offer])}</option>)}
                      </select>
                    </div>
                    <p className="mt-2 text-sm font-bold">{describe(l.segments)}</p>
                    {l.plan.offer === "tradein" && <p className="text-xs text-graphite">{t("Perlu serah unit lama. Syarat disahkan oleh sales manager.")}</p>}
                    <div className="mt-2 flex items-center gap-4 text-sm">
                      <span className="inline-flex items-center rounded-full border border-line">
                        <button aria-label={t("Kurangkan kuantiti")} className="size-9 cursor-pointer text-lg disabled:opacity-30" disabled={l.qty <= 1} onClick={() => set(l.slug, { qty: l.qty - 1 })}>−</button>
                        <b className="w-6 text-center">{l.qty}</b>
                        <button aria-label={t("Tambah kuantiti")} className="size-9 cursor-pointer text-lg disabled:opacity-30" disabled={l.qty >= 9} onClick={() => set(l.slug, { qty: l.qty + 1 })}>+</button>
                      </span>
                      <button className="link" onClick={() => onChange(cart.filter((i) => i.slug !== l.slug))}>{t("Buang")}</button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="rounded-2xl bg-white p-6 xl:sticky xl:top-6">
            <p className="font-bold">{t("Selected products: {n}", { n: units })}</p>
            <p className="mt-4 text-sm text-graphite">{t("Estimated monthly total")}{timeline.length > 1 && `, ${range(timeline[0]).toLowerCase()}`}</p>
            <p aria-live="polite" className="text-6xl font-extrabold tracking-tight">{rm(timeline[0]?.total ?? 0)}</p>

            {timeline.length > 1 && <p className="mt-1 font-bold">{t("Berubah mengikut tempoh, paling tinggi {p} sebulan.", { p: rm(peak) })}</p>}
            {months > 0 && (
              <>
                <div className="mt-6 flex h-28 items-end gap-0.5" aria-hidden="true">
                  {timeline.map((p, i) => (
                    <motion.div key={p.from} className={i === 0 ? "bg-red" : "bg-ink"} style={{ flexGrow: p.to - p.from + 1, flexBasis: 0, minWidth: 6 }} animate={{ height: `${Math.max(3, (p.total / peak) * 100)}%` }} />
                  ))}
                </div>
                <div className="mt-1 flex justify-between text-xs text-graphite" aria-hidden="true"><span>{t("Bulan {a}", { a: 1 })}</span><span>{t("Bulan {a}", { a: months })}</span></div>
                <dl className="mt-4">
                  {timeline.map((p) => (
                    <div key={p.from} className="flex justify-between border-t border-line py-2 text-[15px]"><dt>{range(p)}</dt><dd className="font-extrabold">{rm(p.total)}</dd></div>
                  ))}
                </dl>
              </>
            )}
            {units === 1 && <p className="mt-3 text-sm">{t("Tambah satu lagi produk untuk membuka harga combo (RM10 kurang bagi setiap produk).")}</p>}
            <p className="mt-3 text-xs text-graphite">{t("Anggaran sahaja, tertakluk pengesahan sales manager. Harga combo tidak digabungkan dengan harga promosi.")}</p>
            {lines.length > 0 ? (
              <>
                <a href={message} data-product={lines[0].slug} target="_blank" rel="noopener" className="btn mt-5 w-full">{t("WhatsApp now")}</a>
                <button className="link mt-4 block w-full text-center text-sm" onClick={() => onChange([])}>{t("Reset calculator")}</button>
              </>
            ) : (
              <button className="btn mt-5 w-full" disabled>{t("WhatsApp now")}</button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
