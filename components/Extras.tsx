"use client";
/* eslint-disable @next/next/no-img-element */
import { createElement, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { manualUrl, pageVideos, serviceLabel, wa, type Product } from "@/lib/catalog";
import { benefits, care, suits, supportUrl, videos, type Benefit, type Guide, type Phrase } from "@/lib/care";
import { t } from "@/lib/i18n";

gsap.registerPlugin(ScrollTrigger);
export const say = ([key, values]: Phrase) => t(key, values);

const ICON: Record<Benefit["icon"], string> = {
  wallet: "M6 14h36v26H6zM6 14l28-8v8M32 27h10",
  shield: "M24 5l16 6v12c0 11-7 17-16 20-9-3-16-9-16-20V11zM16 24l6 6 11-12",
  tools: "M30 8a10 10 0 0 0-9 14L8 35l5 5 13-13a10 10 0 0 0 13-13l-6 6-7-2-2-7z",
  self: "M24 6a8 8 0 1 1 0 16 8 8 0 0 1 0-16zM9 43c1-10 7-15 15-15s14 5 15 15",
  combo: "M8 8h14v14H8zM26 8h14v14H26zM8 26h14v14H8zM33 26v14M26 33h14",
  tag: "M6 8h17l19 19-15 15L8 23zM15 16h.1",
  swap: "M8 17h28l-7-8M40 31H12l7 8",
  phone: "M14 4h20v40H14zM21 38h6",
  home: "M6 22L24 7l18 15M11 19v22h26V19M20 41V29h8v12",
};

export function Fit({ product: p }: { product: Product }) {
  const list = suits(p);
  if (!list.length) return null;
  return (
    <section className="wrap py-12">
      <h2 className="h2">{t("Sesuai untuk siapa?")}</h2>
      <ul className="mt-6 flex flex-wrap gap-3">
        {list.map((x) => <li key={x[0]} className="rounded-2xl bg-mist px-5 py-4 text-lg font-semibold">{say(x)}</li>)}
      </ul>
      <p className="mt-3 text-sm text-graphite">{t("Panduan umum berdasarkan saiz dan ciri model. Tanya kami jika rumah anda berbeza.")}</p>
    </section>
  );
}

/** Each icon draws itself as the list scrolls into view. */
export function Benefits({ product: p }: { product: Product }) {
  const root = useRef<HTMLElement>(null);
  const list = benefits(p);
  useEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 75%", once: true } });
      tl.fromTo(".draw", { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut", stagger: 0.08 })
        .from(".gain", { opacity: 0.15, x: -10, duration: 0.5, stagger: 0.08 }, 0.1);
    });
    return () => mm.revert();
  }, [p.slug]);
  if (!list.length) return null;
  return (
    <section ref={root} className="bg-ink py-16 text-white">
      <div className="wrap">
        <h2 className="h2">{t("Apa anda dapat dengan langganan")}</h2>
        <ul className="mt-9 grid gap-x-8 gap-y-6 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((b) => (
            <li key={b.title[0]} className="gain flex items-start gap-4">
              <svg viewBox="0 0 48 48" aria-hidden="true" className="size-11 shrink-0 fill-none stroke-red-bright" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path className="draw" pathLength={1} d={ICON[b.icon]} /></svg>
              <span className="text-lg leading-snug">{say(b.title)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Video({ v }: { v: Guide }) {
  const [play, setPlay] = useState(false);
  return (
    <figure>
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-ink">
        {play ? (
          <iframe src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0`} title={v.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen className="size-full" />
        ) : (
          <button onClick={() => setPlay(true)} aria-label={`${t("Main video")}: ${v.title}`} className="group size-full cursor-pointer">
            <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy" className="size-full object-cover opacity-85 transition-opacity group-hover:opacity-100" />
            <span aria-hidden="true" className="absolute inset-0 m-auto grid size-16 place-content-center rounded-full bg-white/95 pl-1 text-2xl text-ink shadow-xl">▶</span>
          </button>
        )}
      </div>
      <figcaption className="mt-2 text-sm">
        <span className="block font-semibold leading-snug">{v.title}</span>
        <span className="text-graphite">{v.by}. {t(v.exact ? "Dari halaman model ini" : "Panduan LG untuk jenis produk ini")}</span>
      </figcaption>
    </figure>
  );
}

const TABS = [["use", "Cara guna"], ["care", "Pembersihan"], ["service", "Servis"]] as const;

export function Guides({ product: p }: { product: Product }) {
  const [tab, setTab] = useState<Guide["for"]>("use");
  const list = videos(p, pageVideos(p)).filter((v) => v.for === tab);
  const steps = care(p);
  const services = [...new Set(p.plans.map((s) => s.service))];
  return (
    <section className="wrap py-14" id="guides">
      <h2 className="h2">{t("Video dan panduan penjagaan")}</h2>
      <div role="group" aria-label={t("Jenis panduan")} className="mt-6 flex gap-2 overflow-x-auto">
        {TABS.map(([id, name]) => <button key={id} onClick={() => setTab(id)} aria-pressed={tab === id} className="field shrink-0 cursor-pointer !rounded-full !px-5 font-semibold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white">{t(name)}</button>)}
      </div>
      {tab !== "service" && steps && (
        <ul className="mt-6 max-w-2xl">
          {steps[tab === "use" ? "use" : "clean"].map((s) => <li key={s} className="border-b border-line py-3">{t(s)}</li>)}
        </ul>
      )}
      {tab === "service" && (
        <div className="mt-6 max-w-2xl">
          {services.length > 0 && <><p className="font-semibold">{t("Pilihan servis untuk model ini")}</p>
            <ul className="mt-2">{services.map((s) => <li key={s} className="border-b border-line py-3">{serviceLabel(s)}</li>)}</ul></>}
          <a href={wa(t("Assalammualaikum, saya ada soalan servis untuk {name} ({model}).", { name: p.name, model: p.model }))} data-product={p.slug} target="_blank" rel="noopener" className="btn mt-5">{t("Tanya servis di WhatsApp")}</a>
        </div>
      )}
      {list.length > 0 ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">{list.map((v) => <Video key={v.id} v={v} />)}</div>
      ) : (
        <p className="mt-6 text-sm text-graphite">{t("Belum ada video rasmi LG untuk bahagian ini.")}</p>
      )}
      <p className="mt-6 text-sm text-graphite">{t("Panduan ringkas sahaja. Manual pemilik untuk model anda sentiasa diutamakan.")}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        {manualUrl(p) && <a href={manualUrl(p)!} target="_blank" rel="noopener" className="btn btn-ghost">{t("Manual pemilik model ini (Bahasa Inggeris)")}</a>}
        <a href={supportUrl(p)} target="_blank" rel="noopener" className="link">{t("Manual, warranty dan sokongan di LG Malaysia")}</a>
      </div>
    </section>
  );
}

// Only models for which the shop has built a 3D file. Add a line when a new one is made.
const MODELS_3D: Record<string, string> = { "wt2520nhegr-abgreml": "3d/washtower.glb", "gc-l257kqkr-aeprlml": "3d/fridge.glb" };

export function Viewer3D({ product: p }: { product: Product }) {
  const file = MODELS_3D[p.slug];
  const [load, setLoad] = useState(false);
  useEffect(() => { if (load) import("@google/model-viewer"); }, [load]);
  if (!file) return null;
  return (
    <section className="wrap py-12">
      <h2 className="h2">{t("Pusingkan dalam 3D")}</h2>
      <div className="mt-6 h-[70svh] max-h-[40rem] overflow-hidden rounded-3xl bg-mist" data-lenis-prevent>
        {load ? createElement("model-viewer", {
          src: file, alt: `3D: ${p.name}`, "camera-controls": true, "auto-rotate": true, ar: true, "ar-scale": "fixed",
          "shadow-intensity": "1", "camera-orbit": "-25deg 80deg auto", "touch-action": "pan-y", style: { width: "100%", height: "100%" },
        }) : (
          <button onClick={() => setLoad(true)} className="group grid size-full cursor-pointer place-content-center justify-items-center gap-4">
            <img src={p.images[0]} alt="" loading="lazy" className="max-h-[50svh] rounded-2xl" />
            <span className="btn">{t("Buka model 3D")}</span>
          </button>
        )}
      </div>
      <p className="mt-3 max-w-2xl text-sm text-graphite">{t("Model ilustrasi yang dibina kedai ini berdasarkan foto produk LG. Bukan fail CAD rasmi; warna, ukuran dan butiran mungkin berbeza. Pada telefon yang menyokong AR, anda boleh letakkannya di rumah.")}</p>
    </section>
  );
}
