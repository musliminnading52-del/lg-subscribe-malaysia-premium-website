"use client";
import { t } from "@/lib/i18n";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { MAPS_URL, waGeneral } from "@/lib/catalog";

export const Chat = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M9.1 7.8c.5 0 .9.1 1.1.6l.7 1.7-.7.9c.7 1.400 1.800 2.500 3.200 3.100l.8-.8 1.700.8c.3.2.4.5.3.9-.3.9-1.100 1.400-2 1.400-3.200 0-6.600-3.400-6.600-6.400 0-1 .6-2.200 1.500-2.200Z" fill="currentColor" />
  </svg>
);

export default function Manager() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
      tl.from(".portrait", { clipPath: "inset(100% 0 0 0)", duration: 1.1, ease: "expo.inOut" })
        .from(".portrait img", { scale: 1.15, duration: 1.4, ease: "expo.out" }, 0.2)
        .from(".who", { y: 30, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.1 }, 0.6);
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="manager" className="wrap grid gap-10 py-24 md:grid-cols-[0.8fr_1fr] md:items-center">
      <div className="portrait mx-auto w-full max-w-md overflow-hidden rounded-md">
        <img src="img/ahmad-hanafi.webp" alt="Ahmad Hanafi, LG Senior Manager" width={800} height={1019} className="w-full" />
      </div>
      <div>
        <h2 className="who h2">Ahmad Hanafi</h2>
        <p className="who mt-2 text-xl font-bold text-red">LG Senior Manager</p>
        <p className="who mt-4 text-lg">Lotus Kota Bharu<br />Kelantan, Malaysia</p>
        <p className="who mt-2 text-lg text-graphite">WhatsApp 011-3718 9770</p>
        <div className="who mt-7 flex flex-wrap items-center gap-6">
          <span className="relative inline-flex">
            <span aria-hidden="true" className="absolute inset-0 animate-[ring_1.8s_ease-out_infinite] rounded-full bg-red motion-reduce:hidden" />
            <a href={waGeneral()} target="_blank" rel="noopener" className="btn relative gap-2 transition-transform hover:scale-105"><Chat />{t("WhatsApp now")}</a>
          </span>
          <a href={MAPS_URL} target="_blank" rel="noopener" className="link">{t("Arah di Google Maps")}</a>
        </div>
        <img src="img/store.jpg" alt="Bahagian hadapan kedai LG Subscribe, lot F-17" width={768} height={326} loading="lazy" className="who mt-10 w-full max-w-lg rounded-md" />
      </div>
    </section>
  );
}
