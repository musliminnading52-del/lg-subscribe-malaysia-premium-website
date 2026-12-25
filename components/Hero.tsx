"use client";
import { t } from "@/lib/i18n";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import reviews from "@/data/reviews.json";

// Heights are proportional to the real product heights (mm) on LG's spec sheets.
const LINEUP = [
  { src: "img/x-hero-washtower.webp", mm: 1655, alt: "LG WashTower 14/10kg" },
  { src: "img/x-hero-fridge.webp", mm: 1787, alt: "Peti sejuk LG French Door InstaView 508L" },
  { src: "img/x-hero-air.webp", mm: 997, alt: "LG PuriCare 360 AeroBooster" },
  { src: "img/x-cover.webp", mm: 511, alt: "LG PuriCare 360 HIT" },
];
const SLIDES = 2;
const slide = "grid w-full shrink-0 snap-center lg:min-h-[600px] lg:grid-cols-[1fr_1.15fr]";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".line > span", { yPercent: 105, duration: 1, ease: "expo.out", stagger: 0.09 });
    });
    return () => mm.revert();
  }, []);

  const show = (i: number) => {
    const t = track.current!;
    t.scrollTo({ left: ((i + SLIDES) % SLIDES) * t.clientWidth, behavior: "smooth" });
  };

  return (
    <section ref={root} aria-roledescription="carousel" aria-label="Promosi LG Subscribe" className="relative">
      <div ref={track} onScroll={(e) => setCurrent(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]">
        <div className={`${slide} bg-white`}>
          <div className="order-2 flex flex-col justify-center px-5 py-10 sm:px-8 lg:order-1 lg:pl-[max(2rem,calc((100vw-1240px)/2+2rem))]">
            <h1 className="text-[clamp(2.3rem,4.3vw,4rem)] font-extrabold uppercase">
              {t("Upgrade your|lifestyle with|LG Subscribe").split("|").map((line) => (
                <span key={line} className="line block overflow-hidden pb-[0.04em]"><span className="block">{line}</span></span>
              ))}
            </h1>
            <p className="mt-5 max-w-[34rem] text-lg">
              {t("Nikmati teknologi LG premium dengan bayaran bulanan yang lebih mudah. Miliki produk pilihan tanpa perlu keluarkan modal pembelian yang besar.")}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-6">
              <a href="#products" className="btn">{t("Explore LG products")}</a>
              <a href="#reviews" className="link"><span className="text-amber-500" aria-hidden="true">★</span> {t("{rating} daripada {total} ulasan Google", { rating: reviews.rating, total: reviews.total })}</a>
            </div>
          </div>
          <img src="img/store-hero.jpg" alt="Kedai LG Subscribe di Lotus Kota Bharu, lot F-17" width={768} height={1020} className="order-1 h-[360px] w-full object-cover object-[center_12%] sm:h-[600px] lg:order-2 lg:h-[660px]" />
        </div>

        <div className={`${slide} bg-mist`}>
          <div className="order-2 flex flex-col justify-center px-5 py-10 sm:px-8 lg:order-1 lg:pl-[max(2rem,calc((100vw-1240px)/2+2rem))]">
            <h2 className="text-[clamp(2.3rem,4.3vw,4rem)] font-extrabold">{t("Lebih banyak produk, lebih jimat")}</h2>
            <p className="mt-5 max-w-[30rem] text-lg">{t("Langgan 2 produk atau lebih dengan harga combo: RM10 kurang sebulan bagi setiap produk, sampai tamat kontrak.")}</p>
            <div className="mt-7"><a href="#calculator" className="btn">{t("Kira combo anda")}</a></div>
          </div>
          <div className="order-1 flex h-[260px] items-end justify-center gap-[2%] px-4 pb-6 sm:h-[380px] lg:order-2 lg:h-auto lg:pb-16 lg:pt-10">
            {LINEUP.map((p) => (
              <img key={p.src} src={p.src} alt={p.alt} className="min-w-0 object-contain object-bottom drop-shadow-[0_24px_18px_rgba(0,0,0,.18)]" style={{ height: `${(p.mm / 1787) * 92}%` }} />
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-5 py-3">
        <button className="link text-sm" onClick={() => show(current - 1)}>{t("Sebelum")}</button>
        {Array.from({ length: SLIDES }, (_, i) => (
          <button key={i} aria-label={`Slaid ${i + 1}`} aria-current={i === current} onClick={() => show(i)} className="size-2.5 cursor-pointer rounded-full bg-line aria-[current=true]:bg-red" />
        ))}
        <button className="link text-sm" onClick={() => show(current + 1)}>{t("Seterusnya")}</button>
      </div>

      <div className="border-y border-line">
        <ul className="wrap grid gap-x-8 gap-y-4 py-6 text-[15px] font-semibold sm:grid-cols-2 lg:grid-cols-4">
          <li>{t("Tiada bayaran pendahuluan semasa memohon")}</li>
          <li>{t("Bayaran bulanan yang tetap melalui autodebit")}</li>
          <li>{t("Warranty dan servis sepanjang tempoh langganan, mengikut plan")}</li>
          <li>{t("Produk kekal dengan anda selepas kontrak tamat")}</li>
        </ul>
      </div>
    </section>
  );
}
