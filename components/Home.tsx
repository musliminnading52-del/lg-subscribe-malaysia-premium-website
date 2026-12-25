"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef } from "react";
import gsap from "gsap";
import reviews from "@/data/reviews.json";
import { bySlug, categoryName, wa } from "@/lib/catalog";
import { t } from "@/lib/i18n";
import { ICONS } from "./Categories";

/** Pill label, wide display type and a "— bold italic" ending: the page's section heading. */
export const Head = ({ a, b, className = "" }: { a: string; b: string; className?: string }) => (
  <h2 className={`head ${className}`}>{t(a)} <span className="dash">—</span> <em>{t(b)}</em></h2>
);

// Position (% of the stage), depth (scroll speed) and picture of each floating tile.
const TILES = [
  ["img/home-room.jpg", "left-[2%] top-[20%] w-[24%] aspect-[4/3]", 60],
  ["img/home-thinq.jpg", "left-[22%] top-[6%] w-[23%] aspect-[4/3]", 140],
  ["img/gc-g22ffqab-aeprlml-0.jpg", "left-[13%] top-[55%] w-[19%] aspect-square bg-white", 200],
  ["img/55qned87bsa-ats-0.jpg", "left-[71%] top-[12%] w-[21%] aspect-square bg-white", 110],
  ["img/home-care.jpg", "left-[76%] top-[52%] w-[22%] aspect-[4/3]", 40],
  ["img/wt1410nhb-apbrqml-0.jpg", "left-[56%] top-[58%] w-[18%] aspect-square bg-white", 180],
  ["img/as60ghbt0-aml-5.jpg", "left-[33%] top-[64%] w-[22%] aspect-[4/3]", 90],
  ["img/ahmad-hanafi.webp", "left-[57%] top-[2%] w-[16%] aspect-[4/5]", 230],
  ["img/store-hero.jpg", "left-[36%] top-[20%] w-[28%] aspect-[3/4] z-10", 100],
] as const;

export function Hero() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>(".tile").forEach((tile) => {
        const speed = Number(tile.dataset.speed);
        gsap.fromTo(tile, { y: speed }, { y: -speed, ease: "none", scrollTrigger: { trigger: ".stage-tiles", start: "top bottom", end: "bottom top", scrub: true } });
      });
    });
    return () => mm.revert();
  }, []);
  const title = t("Upgrade your|lifestyle with|LG Subscribe").split("|").join(" ");

  return (
    <div ref={root} className="block-red overflow-hidden">
      <section className="pt-28 md:pt-32">
        <div className="wrap flex flex-wrap gap-2"><span className="pill">{t("Bayaran bulanan")}</span><span className="pill">Lotus Kota Bharu</span></div>
        <h1 className="sr-only">{title}</h1>
        <div aria-hidden="true" className="mt-4 flex w-max animate-[slide_26s_linear_infinite] motion-reduce:animate-none">
          {[0, 1].map((i) => <span key={i} className="giant pr-[0.4em]">{title} ✳</span>)}
        </div>
      </section>
      <section className="stage-tiles relative mx-auto h-[92vw] max-h-[900px] max-w-[1440px] md:h-[66vw]" aria-label={t("Gambar kedai dan produk")}>
        {TILES.map(([src, at, speed]) => (
          <img key={src} src={src} alt="" data-speed={speed} className={`tile absolute rounded-sm object-cover shadow-2xl ${at}`} />
        ))}
      </section>
    </div>
  );
}

export function Intro() {
  return (
    <div className="block-red pb-24 pt-10">
      <section className="wrap">
        <span className="pill">{t("Apa yang kami tawarkan")}</span>
        <Head a="Perkakas LG premium yang anda akan" b="suka." className="mt-5 max-w-3xl" />
        <div className="mt-12 md:ml-auto md:max-w-md">
          <p>{t("Nikmati teknologi LG premium dengan bayaran bulanan yang lebih mudah. Miliki produk pilihan tanpa perlu keluarkan modal pembelian yang besar.")}</p>
          <a href="#products" className="btn mt-7">{t("Explore LG products")}</a>
          <ul className="mt-10 flex flex-wrap gap-3">
            {[[`${reviews.rating}★`, "Google"], [String(reviews.total), t("ulasan")], ["5/7", t("tahun warranty")], ["RM0", t("pendahuluan")]].map(([big, small]) => (
              <li key={small} className="grid size-[5.5rem] place-content-center rounded-full bg-white px-1 text-center text-ink">
                <b className="text-xl leading-none">{big}</b><span className="mt-1 text-[10px] font-bold uppercase leading-tight">{small}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap pt-28 text-center">
        <Head a="Teknologi LG untuk" b="rumah Malaysia" className="mx-auto max-w-3xl" />
        <p className="mx-auto mt-6 max-w-2xl">{t("Dari peti sejuk hingga penapis air, pilih produk yang sesuai dengan rumah anda dan bayar secara bulanan.")}</p>
        <div className="mt-14 grid gap-6 md:grid-cols-2 md:gap-12">
          {["gc-g22ffqab-aeprlml", "as60ghbt0-aml"].map((slug, i) => {
            const p = bySlug(slug)!;
            return (
              <a key={slug} href={`#p-${slug}`} className={`group block overflow-hidden rounded-sm bg-white text-ink ${i ? "md:mt-20" : ""}`}>
                <img src={p.images[0]} alt={p.name} loading="lazy" className="aspect-[4/5] w-full object-contain p-10 transition-transform duration-700 group-hover:scale-105" />
                <span className="block px-6 pb-6 text-left font-bold uppercase">{p.name}</span>
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export function Services() {
  const rented = ICONS.filter((c) => c.route && c.id !== "all");
  return (
    <div className="block-red pb-24">
      <section className="wrap">
        <Head a="Satu langganan untuk" b="seluruh rumah" className="max-w-3xl" />
        <div className="mt-12 grid gap-12 md:grid-cols-2">
          <div>
            <p className="max-w-md">{t("Pilih kategori untuk lihat semua model dan harga sewa bulanan.")}</p>
            <ul className="mt-9 flex flex-wrap gap-6">
              {rented.map((c) => (
                <li key={c.id} className="w-20 text-center">
                  <a href={`#${c.route}`} className="group block">
                    <img src={`img/icons/${c.id}.svg`} alt="" width={48} height={48} className="mx-auto size-12 invert transition-transform group-hover:-translate-y-1" />
                    <span className="mt-2 block text-[11px] font-bold uppercase leading-tight">{t(c.label)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <span className="pill">{t("Kategori")}</span>
            <ul className="mt-6 columns-2 text-sm font-semibold uppercase leading-8">
              {ICONS.filter((c) => c.id !== "all").map((c) => (
                <li key={c.id}>
                  {c.route ? <a href={`#${c.route}`} className="hover:underline">{t(c.label)}</a> : (
                    <a href={wa(t("Assalammualaikum, saya ingin tanya harga LG Subscribe untuk {name}.", { name: t(c.label) }))} target="_blank" rel="noopener" className="opacity-70 hover:underline">{t(c.label)} ({t("Tanya harga")})</a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

export function Picks() {
  return (
    <div className="bg-ink py-24 text-white">
      <section className="wrap">
        <span className="pill">{t("Produk kami")}</span>
        <Head a="Produk pilihan" b="untuk anda" className="mt-5 max-w-3xl" />
        <div className="mt-14 grid gap-x-3 gap-y-12 sm:grid-cols-2">
          {["wt1410nhb-apbrqml", "55qned87bsa-ats", "wd518an-albrlml", "s3-q12jaypp-atwgse1"].map((slug) => {
            const p = bySlug(slug)!;
            return (
              <a key={slug} href={`#p-${slug}`} className="group block">
                <span className="block overflow-hidden bg-white">
                  <img src={p.images[0]} alt={p.name} loading="lazy" className="aspect-[4/3] w-full object-contain p-8 transition-transform duration-700 group-hover:scale-110" />
                </span>
                <span className="mt-4 block text-lg font-bold uppercase">{p.name}</span>
                <span className="pill mt-2">{t(categoryName(p.category))}</span>
              </a>
            );
          })}
        </div>
        <div className="mt-14 text-center"><a href="#products" className="btn">{t("Lihat semua produk")}</a></div>
      </section>
    </div>
  );
}

export function Hello({ href }: { href: string }) {
  const strip = `WhatsApp 011-3718 9770 ✳ Lotus Kota Bharu, Kelantan ✳ Ahmad Hanafi, LG Senior Manager ✳ `;
  return (
    <section className="block-red overflow-hidden pt-20">
      <div className="wrap"><span className="pill">{t("Mula bersama kami")}</span></div>
      <div className="relative grid place-items-center py-6">
        <p aria-hidden="true" className="hello">{t("HELLO")}</p>
        <a href={href} target="_blank" rel="noopener" className="go absolute grid size-28 place-content-center rounded-full bg-white text-center text-base font-extrabold uppercase text-ink transition-transform hover:scale-110 md:size-36">
          {t("Jom!")}<span className="block text-[11px] font-bold">WhatsApp</span>
        </a>
      </div>
      <div className="overflow-hidden border-y border-white/60 py-3" aria-hidden="true">
        <div className="flex w-max animate-[slide_22s_linear_infinite] whitespace-nowrap text-sm font-bold uppercase motion-reduce:animate-none"><span>{strip.repeat(2)}</span><span>{strip.repeat(2)}</span></div>
      </div>
    </section>
  );
}
