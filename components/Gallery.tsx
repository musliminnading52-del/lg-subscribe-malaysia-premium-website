"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import { t } from "@/lib/i18n";
import Photo from "./Photo";
import type { Product } from "@/lib/catalog";

/** Swipe, thumbnails, arrows and a full-screen view with zoom. */
export default function Gallery({ product: p }: { product: Product }) {
  const track = useRef<HTMLDivElement>(null);
  const zoom = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState(0);
  const [big, setBig] = useState(false);
  const n = p.images.length;
  const show = (i: number) => {
    const el = track.current!;
    el.scrollTo({ left: ((i + n) % n) * el.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const label = (i: number) => `${p.name}, ${t("gambar {i} daripada {n}", { i: i + 1, n })}`;
  const arrow = "absolute top-1/2 grid size-11 -translate-y-1/2 cursor-pointer place-content-center rounded-full bg-white/90 text-2xl shadow-md";

  if (!n) {
    return (
      <div className="rounded-3xl bg-white p-6 text-center">
        <Photo alt={p.name} className="aspect-square w-full" />
        <p className="text-sm text-graphite">{t("LG belum menerbitkan gambar untuk model ini. Kami boleh kongsikan gambar unit di kedai.")}</p>
      </div>
    );
  }
  return (
    <div>
      <div className="relative overflow-hidden rounded-3xl bg-white">
        <div ref={track} data-lenis-prevent-horizontal tabIndex={0} aria-label={t("Galeri gambar")} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          className="flex aspect-[4/3] snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] sm:aspect-square">
          {p.images.map((src, i) => (
            <button key={src} onClick={() => { setBig(false); zoom.current?.showModal(); }} aria-label={`${t("Besarkan")}: ${label(i)}`} className="size-full shrink-0 cursor-zoom-in snap-start p-3">
              <img src={src} alt={label(i)} loading={i ? "lazy" : "eager"} className="size-full object-contain" />
            </button>
          ))}
        </div>
        {n > 1 && (
          <>
            <button aria-label={t("Sebelum")} className={`${arrow} left-3`} onClick={() => show(at - 1)}>‹</button>
            <button aria-label={t("Seterusnya")} className={`${arrow} right-3`} onClick={() => show(at + 1)}>›</button>
            <p className="absolute bottom-3 right-3 rounded-full bg-ink/70 px-3 py-1 text-xs font-semibold text-white">{at + 1} / {n}</p>
          </>
        )}
      </div>
      {n > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1" data-lenis-prevent-horizontal>
          {p.images.map((src, i) => (
            <button key={src} onClick={() => show(i)} aria-pressed={i === at} aria-label={label(i)} className="size-16 shrink-0 cursor-pointer rounded-xl border-2 border-transparent bg-white p-1 aria-pressed:border-ink">
              <img src={src} alt="" loading="lazy" className="size-full object-contain" />
            </button>
          ))}
        </div>
      )}
      <dialog ref={zoom} data-lenis-prevent aria-label={label(at)} className="m-auto h-[92dvh] w-[96vw] max-w-6xl rounded-2xl bg-white p-0 backdrop:bg-black/80">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between p-3">
            <button className="link text-sm" onClick={() => setBig(!big)}>{t(big ? "Kecilkan" : "Zum")}</button>
            <span className="text-sm">{at + 1} / {n}</span>
            <button className="link text-sm" onClick={() => zoom.current?.close()}>{t("Tutup")}</button>
          </div>
          <div className="relative min-h-0 flex-1">
            <div className="size-full overflow-auto">
              <img src={p.images[at] ?? p.images[0]} alt={label(at)} loading="lazy" onClick={() => setBig(!big)} className={big ? "w-[220%] max-w-none cursor-zoom-out" : "size-full cursor-zoom-in object-contain"} />
            </div>
            {n > 1 && (
              <>
                <button aria-label={t("Sebelum")} className={`${arrow} left-3`} onClick={() => { setBig(false); show(at - 1); setAt((at - 1 + n) % n); }}>‹</button>
                <button aria-label={t("Seterusnya")} className={`${arrow} right-3`} onClick={() => { setBig(false); show(at + 1); setAt((at + 1) % n); }}>›</button>
              </>
            )}
          </div>
        </div>
      </dialog>
    </div>
  );
}
