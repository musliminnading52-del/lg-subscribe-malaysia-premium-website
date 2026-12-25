"use client";
import { t } from "@/lib/i18n";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { CATEGORIES, best, cash, hasCash, categoryName, code, inCategory, models, products, size, wa, variantLabel, variants, rm, serviceLabel, waProduct, type Product } from "@/lib/catalog";
import Photo from "./Photo";
import type { Item } from "./Calculator";
import { suits } from "@/lib/care";
import { say } from "./Extras";

const FILTERS = [{ id: "products", label: "All" }, ...CATEGORIES];
// How to choose a size, shown at the top of the category.
const SIZING: Record<string, string> = {
  refrigerators: "Pilih ikut bilangan isi rumah dan ruang dapur. Semak ukuran pintu sebelum memesan.",
  washers: "Pilih kapasiti ikut jumlah baju seminggu. Selimut tebal perlukan dram yang lebih besar.",
  water: "Pilih model atas kaunter atau bawah sinki ikut susun atur dapur anda.",
  "air-purifiers": "Padankan keluasan bilik dengan keluasan yang disyorkan pada setiap model.",
  "air-conditioners": "1.0HP untuk bilik kecil, 1.5HP untuk bilik utama, 2.0HP ke atas untuk ruang tamu.",
  tv: "Lebih jauh tempat duduk, lebih besar skrin yang selesa.",
};

// Rental price first; products LG only sells for cash go last.
const rank = (p: Product) => best(p)?.segments[0].amount ?? 1e6 + (p.cash ?? 0);

export default function Catalogue({ route, onAdd, cart }: { route: string; onAdd: (slug: string) => void; cart: Item[] }) {
  const category = route; // the address is the filter, so the sidebar and the back button agree
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const grid = useRef<HTMLDivElement>(null);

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


  const total = models.filter((p) => inCategory(p, category)).length;
  const sizes = SIZING[category];

  return (
    <section id="products" className="min-h-svh bg-mist pb-16 pt-24 lg:pt-10">
      <div className="wrap">
      <h1 className="h2">{category === "products" ? t("LG Subscribe: semua produk") : t(categoryName(category))}</h1>
      {category === "products" ? <p className="mt-3 max-w-2xl text-graphite">{t("{m} model ({s} SKU) dengan harga sewa bulanan. Harga cash untuk air purifier dan water purifier sahaja.", { m: models.filter((x) => x.plans.length).length, s: products.filter((x) => x.plans.length).length })}</p>
        : sizes && <p className="mt-3 max-w-2xl text-graphite">{t(sizes)}</p>}

      <nav aria-label={t("Kategori")} className="mt-8 flex gap-2 overflow-x-auto pb-2" data-lenis-prevent-horizontal>
        {FILTERS.map((f) => (
          <a key={f.id} href={`#${f.id}`} aria-current={category === f.id ? "page" : undefined} className="flex w-24 shrink-0 flex-col items-center gap-2 rounded-2xl bg-white px-1 py-3 text-center text-xs font-semibold leading-tight aria-[current=page]:bg-ink aria-[current=page]:text-white">
            <img src={`img/icons/${f.id === "products" ? "all" : f.id}.svg`} alt="" width={32} height={32} className="size-8 rounded-full bg-white p-0.5" />
            {t(f.label)}
          </a>
        ))}
      </nav>
      {total === 0 ? (
        <div className="mt-10 max-w-xl rounded-3xl bg-white p-8">
          <p className="text-lg">{t("Harga sewa untuk kategori ini belum diterbitkan dalam senarai kami. Tanya kami untuk model dan harga terkini.")}</p>
          <a href={wa(t("Assalammualaikum, saya ingin tanya harga LG Subscribe untuk {name}.", { name: t(categoryName(category)) }))} target="_blank" rel="noopener" className="btn mt-6">{t("Tanya harga di WhatsApp")}</a>
        </div>
      ) : <>
      <p className="mt-4 text-sm font-semibold" aria-live="polite">{t("{n} model dipaparkan", { n: shown.length })}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Cari nama atau nombor model")} aria-label={t("Cari nama atau nombor model")} className="field min-w-0 flex-1 sm:max-w-sm" />
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label={t("Susun mengikut harga")} className="field">
          <option value="featured">{t("Susunan asal")}</option>
          <option value="low">{t("Harga: rendah ke tinggi")}</option>
          <option value="high">{t("Harga: tinggi ke rendah")}</option>
        </select>
      </div>

      {shown.length === 0 && <p className="py-16 text-lg">{t("Tiada produk sepadan.")} <a href="#products" className="link" onClick={() => setQuery("")}>{t("Lihat semua produk")}</a></p>}

      <div ref={grid} className="mt-10 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => {
          const rent = best(p);
          const price = cash(p);
          const count = cart.find((i) => i.slug === p.slug)?.qty;
          return (
            <article key={p.slug} className="card group flex flex-col rounded-3xl bg-white p-4">
              <a href={`#p-${p.slug}`} className="stage block aspect-square !rounded-xl !bg-white" aria-label={p.name} tabIndex={-1}>
                <Photo src={p.images[0]} alt={p.name} className="size-full object-contain p-6 transition-transform duration-700 ease-out group-hover:scale-105" />
              </a>
              <p className="mt-5 text-sm font-semibold text-red">{t(categoryName(p.category))}</p>
              <h2 className="mt-1 text-xl font-bold leading-snug">{p.name}</h2>
              <p className="mt-1 text-sm text-graphite">{t("Model")} {variants(p).length > 1 ? code(p) : p.model}</p>
              {variants(p).length > 1 && <p className="text-sm text-graphite">{t("{n} pilihan: {list}", { n: variants(p).length, list: variants(p).map(variantLabel).join(", ") })}</p>}
              {size(p).length > 0 && <p className="mt-2 text-sm font-bold">{t("Saiz: {size}", { size: size(p).join(", ") })}</p>}
              {suits(p)[0] && <p className="mt-2 self-start rounded-full bg-mist px-3 py-1 text-xs font-semibold">{say(suits(p)[0])}</p>}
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
                ) : !p.cash ? (
                  <>
                    <p className="text-2xl font-extrabold">{t("Tanya harga")}</p>
                    <p className="mt-1 min-h-10 text-sm">{t("Harga sewa belum diterbitkan untuk model ini.")}</p>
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
      </>}
      </div>
    </section>
  );
}
