"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import reviews from "@/data/reviews.json";
import { CATEGORIES, best, bySlug, inCategory, models, rm, wa, waGeneral, type Product } from "@/lib/catalog";
import { headline, type Plan } from "@/lib/pricing";
import { t } from "@/lib/i18n";
import Photo from "./Photo";

gsap.registerPlugin(ScrollTrigger);

/** Lowest monthly price with no promo, combo or trade-in: it stays the same for the whole contract. */
export const steady = (p: Product) => {
  const flat = p.plans.map(({ service, prices }) => ({ service, prices: Object.fromEntries(Object.entries(prices).filter(([k]) => k.startsWith("orig"))) }));
  const { plan, segments } = headline(flat);
  return { plan, amount: segments[0].amount };
};

const ROOMS = [
  { id: "kitchen", name: "Dapur", line: "Makanan segar, air minuman terus dari paip, pinggan dibasuh sendiri.", items: ["gc-g22ffqab-aeprlml", "wd518an-albrlml", "dfc533fv-apyreml"] },
  { id: "laundry", name: "Ruang dobi", line: "Basuh dan kering dalam satu menara, walaupun musim tengkujuh.", items: ["wt2520nhegr-abgreml"] },
  { id: "living", name: "Ruang tamu", line: "Skrin besar untuk seisi keluarga, udara yang ditapis untuk dihirup.", items: ["55qned87bsa-ats", "as60ghbt0-aml"] },
  { id: "bedroom", name: "Bilik tidur", line: "Tidur sejuk dengan pemampat inverter yang senyap.", items: ["s3-q12jaypp-atwgse1"] },
];

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const star = bySlug("wt2520nhegr-abgreml")!;
  const [first, next] = best(star)!.segments;
  useEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // The one orchestrated entrance: the appliance is wheeled in, then the words settle.
      gsap.timeline({ defaults: { ease: "expo.out" } })
        .from(".star", { yPercent: 12, scale: 0.92, opacity: 0, duration: 1.4 })
        .from(".line", { yPercent: 105, duration: 1, stagger: 0.09 }, 0.15)
        .from(".after", { y: 18, opacity: 0, duration: 0.7, stagger: 0.08 }, 0.55);
      gsap.to(".star img", { yPercent: -7, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="overflow-hidden bg-white pt-24 lg:pt-10">
      <div className="wrap grid items-center gap-6 lg:min-h-[86svh] lg:grid-cols-[1.05fr_1fr]">
        <div className="pb-4 lg:pb-12">
          <h1 className="display">
            {t("Upgrade your|lifestyle with|LG Subscribe").split("|").map((line) => <span key={line} className="block overflow-hidden"><span className="line block">{line}</span></span>)}
          </h1>
          <p className="after mt-5 max-w-md text-lg text-graphite">{t("Nikmati teknologi LG premium dengan bayaran bulanan yang lebih mudah. Miliki produk pilihan tanpa perlu keluarkan modal pembelian yang besar.")}</p>
          <div className="after mt-7 flex flex-wrap gap-3">
            <a href="#rooms" className="btn">{t("Masuk showroom")}</a>
            <a href={waGeneral()} target="_blank" rel="noopener" className="btn btn-ghost">{t("WhatsApp now")}</a>
          </div>
          <p className="after mt-7 text-sm">
            <a href={reviews.url} target="_blank" rel="noopener" className="link"><span aria-hidden="true" className="text-amber-500">★★★★★</span> {t("{r} daripada {total} ulasan Google", { r: reviews.rating, total: reviews.total })}</a>
          </p>
        </div>
        <a href={`#p-${star.slug}`} className="star group relative mx-auto block w-full max-w-xl">
          <img src={star.images[0]} alt={star.name} fetchPriority="high" className="w-full" />
          <span className="absolute bottom-4 left-0 rounded-2xl bg-white px-4 py-3 shadow-xl">
            <span className="block text-xs text-graphite">WashTower 25/20kg</span>
            <b className="text-2xl">{rm(first.amount)}</b><span className="text-xs"> {t("/ bulan")}</span>
            {next && <span className="block text-xs">{t("{m} bulan pertama, kemudian {a}.", { m: first.months, a: rm(next.amount) })}</span>}
          </span>
        </a>
      </div>
    </section>
  );
}

/** A walk through the house. The monthly total in the corner adds up room by room. */
export function Rooms({ onAdd }: { onAdd: (items: { slug: string; plan: Plan }[]) => void }) {
  const root = useRef<HTMLElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const shown = useRef({ value: 0 });
  const [reached, setReached] = useState(-1); // no room entered yet
  const [added, setAdded] = useState(false);
  const rooms = ROOMS.map((r) => ({ ...r, products: r.items.map((s) => bySlug(s)!) }));
  const picked = rooms.slice(0, reached + 1).flatMap((r) => r.products);
  const total = picked.reduce((n, p) => n + steady(p).amount, 0);

  useEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add("all", () => {
      gsap.utils.toArray<HTMLElement>(".room").forEach((room, i) => {
        ScrollTrigger.create({ trigger: room, start: "top 60%", onEnter: () => setReached(i), onLeaveBack: () => setReached(i - 1) });
      });
    });
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>(".appliance").forEach((el) => {
        gsap.fromTo(el, { y: 60, scale: 0.94 }, { y: 0, scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 55%", scrub: 0.5 } });
      });
    });
    return () => mm.revert();
  }, []);

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tween = gsap.to(shown.current, { value: total, duration: still ? 0 : 0.6, ease: "power2.out", onUpdate: () => { if (counter.current) counter.current.textContent = rm(Math.round(shown.current.value)); } });
    return () => { tween.kill(); };
  }, [total]);

  return (
    <section ref={root} id="rooms" className="bg-mist">
      <div className="wrap pt-20">
        <h2 className="h2 max-w-2xl">{t("Satu rumah, satu bayaran bulanan")}</h2>
        <p className="mt-4 max-w-xl text-graphite">{t("Berjalan dari bilik ke bilik. Jumlah di bawah bertambah mengikut harga biasa setiap produk, tanpa promosi.")}</p>
      </div>
      {rooms.map((r) => (
        <div key={r.id} className="room wrap py-12 md:py-20">
          <h3 className="text-3xl font-semibold md:text-4xl">{t(r.name)}</h3>
          <p className="mt-2 max-w-md text-graphite">{t(r.line)}</p>
          <ul className={`mt-8 grid gap-4 ${r.products.length === 1 ? "" : r.products.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
            {r.products.map((p) => (
              <li key={p.slug}>
                <a href={`#p-${p.slug}`} className="group flex h-full flex-col rounded-3xl bg-white p-5">
                  <span className="appliance block"><Photo src={p.images[0]} alt={p.name} className={`w-full object-contain transition-transform duration-500 group-hover:scale-105 ${r.products.length === 1 ? "h-[22rem] md:h-[30rem]" : "h-64"}`} /></span>
                  <span className="mt-4 block font-bold leading-snug">{p.name}</span>
                  <span className="mt-auto pt-2 text-lg"><b>{rm(steady(p).amount)}</b> <span className="text-sm text-graphite">{t("/ bulan")}</span></span>
                </a>
              </li>
            ))}
          </ul>
          <a className="link mt-5 inline-block" target="_blank" rel="noopener"
            href={wa(`${t("Assalammualaikum, saya berminat dengan produk ini untuk {room}:", { room: t(r.name) })}\n${r.products.map((p) => `- ${p.name} (${p.model}): ${rm(steady(p).amount)} ${t("/ bulan")}`).join("\n")}`)}>
            {t("WhatsApp tentang {room}", { room: t(r.name).toLowerCase() })}
          </a>
        </div>
      ))}
      <div className={`total sticky bottom-[4.5rem] z-20 px-3 pb-3 transition-[opacity,translate] duration-300 lg:bottom-4 ${reached < 0 ? "invisible translate-y-6 opacity-0" : ""}`}>
        <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-x-5 gap-y-2 rounded-2xl bg-ink px-5 py-3 text-white shadow-2xl">
          <p>
            <span className="block text-xs text-white/70">{t("{n} produk, harga biasa", { n: picked.length })}</span>
            <span ref={counter} className="text-3xl font-bold tabular-nums">{rm(total)}</span><span className="text-sm"> {t("/ bulan")}</span>
          </p>
          <button className="btn !bg-white !text-ink" onClick={() => { onAdd(picked.map((p) => ({ slug: p.slug, plan: steady(p).plan }))); setAdded(true); }}>{t("Masukkan ke combo")}</button>
          {added && <a href="#calculator" className="link w-full text-sm hover:text-white">{t("Ditambah. Lihat calculator")}</a>}
        </div>
      </div>
    </section>
  );
}

export function CategoryGrid() {
  return (
    <section className="bg-white py-20">
      <div className="wrap">
        <h2 className="h2">{t("Semua kategori")}</h2>
        <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {CATEGORIES.map((c) => {
            const list = models.filter((p) => inCategory(p, c.id));
            const face = list.find((p) => p.images[0]);
            return (
              <li key={c.id}>
                <a href={`#${c.id}`} className="group flex h-full flex-col rounded-3xl p-4 ring-1 ring-line transition-shadow hover:shadow-lg">
                  <span className="grid aspect-[4/3] place-content-center">
                    {face ? <img src={face.images[0]} alt="" loading="lazy" className="size-full max-h-40 object-contain transition-transform duration-500 group-hover:scale-105" />
                      : <img src={`img/icons/${c.id}.svg`} alt="" loading="lazy" className="size-16" />}
                  </span>
                  <span className="mt-3 font-bold leading-tight">{t(c.label)}</span>
                  <span className="text-sm text-graphite">{list.length ? t("{n} model", { n: list.length }) : t("Tanya harga")}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
