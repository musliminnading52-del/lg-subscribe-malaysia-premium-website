"use client";
import { t } from "@/lib/i18n";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { best, cash, hasCash, categoryName, code, models, products, size, variantLabel, variants, rm, serviceLabel, waProduct, type Product } from "@/lib/catalog";
import Photo from "./Photo";
import type { Item } from "./Calculator";
import { ICONS } from "./Categories";

const FILTERS = ICONS.filter((c) => c.route);
const inCategory = (p: Product, id: string) => id === "all" || p.category === id || p.kind === id;
// Rental price first; products LG only sells for cash go last.
const rank = (p: Product) => best(p)?.segments[0].amount ?? 1e6 + (p.cash ?? 0);

export default function Catalogue({ route, onAdd, cart }: { route: string; onAdd: (slug: string) => void; cart: Item[] }) {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (route === "products") setCategory("all");
    else if (route === "air") setCategory("air");
    else if (FILTERS.some((f) => f.route === route)) setCategory(route);
  }, [route]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = models.filter((p) => inCategory(p, category) && (!q || variants(p).some((v) => `${v.name} ${v.model} ${categoryName(v.category)} ${size(v).join(" ")}`.toLowerCase().includes(q))));
    if (sort === "featured") return list;
    return [...list].sort((a, b) => (sort === "low" || !a.plans.length || !b.plans.length ? rank(a) - rank(b) : rank(b) - rank(a)));
  }, [category, query, sort]);

  useEffect(() => {
    const mm = gsap.matchMedia(grid);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".card", { y: 32, opacity: 0, duration: 0.6, ease: "power3.out", stagger: { amount: 0.5 }, scrollTrigger: { trigger: grid.current, start: "top 85%", once: true } });
    });
    return () => mm.revert();
  }, [shown]);

  return (
    <section id="products" className="glass-bg pb-10 pt-28">
      <div className="wrap">
      <h1 className="h2">{t("LG Subscribe: semua produk")}</h1>
      <p className="mt-3 text-graphite">{t("{m} model ({s} SKU) dengan harga sewa bulanan. Harga cash untuk air purifier dan water purifier sahaja.", { m: models.length, s: products.length })}</p>

      <div role="group" aria-label={t("Kategori")} className="mt-8 flex gap-2 overflow-x-auto border-b border-line">
        {FILTERS.map((f) => {
          const id = f.id;
          return (
            <button key={id} onClick={() => setCategory(id)} aria-pressed={category === id} className="flex w-28 shrink-0 cursor-pointer flex-col items-center border-b-2 border-transparent px-1 py-3 text-xs font-bold leading-tight text-graphite hover:text-ink aria-pressed:border-red aria-pressed:text-ink">
              <img src={`img/icons/${id}.svg`} alt="" width={36} height={36} className="mb-2 size-9" />
              {t(f.label)}
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-sm font-semibold" aria-live="polite">{t("{n} model dipaparkan", { n: shown.length })}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Cari nama atau nombor model")} aria-label={t("Cari nama atau nombor model")} className="field min-w-0 flex-1 sm:max-w-sm" />
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label={t("Susun mengikut harga")} className="field">
          <option value="featured">{t("Susunan asal")}</option>
          <option value="low">{t("Harga: rendah ke tinggi")}</option>
          <option value="high">{t("Harga: tinggi ke rendah")}</option>
        </select>
      </div>

      {shown.length === 0 && <p className="py-16 text-lg">{t("Tiada produk sepadan.")} <button className="link" onClick={() => { setQuery(""); setCategory("all"); }}>{t("Lihat semua produk")}</button></p>}

      <div ref={grid} className="mt-10 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => {
          const rent = best(p);
          const price = cash(p);
          const count = cart.find((i) => i.slug === p.slug)?.qty;
          return (
            <article key={p.slug} className="card glass group flex flex-col p-4">
              <a href={`#p-${p.slug}`} className="stage block aspect-square !rounded-xl !bg-white" aria-label={p.name} tabIndex={-1}>
                <Photo src={p.images[0]} alt={p.name} className="size-full object-contain p-6 transition-transform duration-700 ease-out group-hover:scale-105" />
              </a>
              <p className="mt-5 text-sm font-semibold text-red">{t(categoryName(p.category))}</p>
              <h3 className="mt-1 text-2xl font-extrabold">{p.name}</h3>
              <p className="mt-1 text-sm text-graphite">{t("Model")} {variants(p).length > 1 ? code(p) : p.model}</p>
              {variants(p).length > 1 && <p className="text-sm text-graphite">{t("{n} pilihan: {list}", { n: variants(p).length, list: variants(p).map(variantLabel).join(", ") })}</p>}
              {size(p).length > 0 && <p className="mt-2 text-sm font-bold">{t("Saiz: {size}", { size: size(p).join(", ") })}</p>}
              <ul className="mt-4 space-y-1.5 text-[15px]">
                {p.usps.map((u) => <li key={u} className="border-b border-line pb-1.5 last:border-0">{t(u)}</li>)}
              </ul>
              <div className="mt-auto pt-6">
                {rent ? (
                  <>
                    <p className="text-sm text-graphite">{t("Sewa dari")}</p>
                    <p className="text-4xl font-extrabold tracking-tight">{rm(rent.segments[0].amount)}<span className="text-base font-semibold"> {t("/ bulan")}</span></p>
                    <p className="mt-1 min-h-10 text-sm">
                      {rent.segments[1] && <b>{t("{m} bulan pertama, kemudian {a}.", { m: rent.segments[0].months, a: rm(rent.segments[1].amount) })} </b>}
                      {t("Kontrak {y} tahun, {service}.", { y: rent.plan.term, service: serviceLabel(rent.plan.service).toLowerCase() })}
                    </p>
                    {hasCash(p) && (
                      <p className="mt-2 border-t border-line pt-2 text-sm">
                        {price ? <>{price.label}: <b className="text-base">{price.from ? t("dari {a}", { a: rm(price.amount) }) : rm(price.amount)}</b></> : t("Harga cash: tanya kami")}
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <p className="text-sm text-graphite">{t("Harga cash di lg.com")}</p>
                    <p className="text-4xl font-extrabold tracking-tight">{rm(p.cash!)}</p>
                    <p className="mt-1 min-h-10 text-sm">{t("Tiada plan sewa dipaparkan untuk model ini.")}</p>
                  </>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                  <a href={`#p-${p.slug}`} className="btn">{t("View product")}</a>
                  {rent && <button onClick={() => onAdd(p.slug)} className="link text-sm">{count ? t("Dalam combo ({n}), tambah lagi", { n: count }) : t("Tambah ke combo")}</button>}
                  <a href={waProduct(p, rent?.plan, rent?.segments)} data-product={p.slug} target="_blank" rel="noopener" className="link text-sm">WhatsApp</a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      </div>
    </section>
  );
}
