"use client";
import { t } from "@/lib/i18n";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef } from "react";
import { bySlug, size } from "@/lib/catalog";

export type Order = { url: string; slug?: string };

/** Shown before WhatsApp opens: a lorry carries the chosen product from the LG hub to the customer's house. */
export default function Delivery({ order, onClose }: { order: Order | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (order) ref.current?.showModal(); else ref.current?.close(); }, [order]);
  const p = order?.slug ? bySlug(order.slug) : undefined;

  return (
    <dialog ref={ref} onClose={onClose} data-lenis-prevent aria-labelledby="delivery-title" className="m-auto w-[min(94vw,36rem)] rounded-2xl bg-white p-6 text-ink shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm">
      {order && (
        <>
          <h2 id="delivery-title" className="text-2xl font-extrabold">{t("Dari hub LG ke rumah anda")}</h2>
          {p && <p className="mt-1 text-sm text-graphite">{p.name}{size(p).length > 0 && ` (${size(p).join(", ")})`}</p>}

          <div className="relative mt-5 h-36 overflow-hidden rounded-xl bg-mist" aria-hidden="true">
            <svg viewBox="0 0 64 64" className="absolute bottom-8 left-2 h-16 w-16"><path d="M4 60V26l28-16 28 16v34Z" fill="#55555c" /><path d="M18 60V36h28v24Z" fill="#e3e1e6" /><path d="M18 44h28M18 52h28" stroke="#55555c" strokeWidth="2" /></svg>
            <svg viewBox="0 0 64 64" className="absolute bottom-8 right-2 h-16 w-16"><path d="M10 60V30L32 10l22 20v30Z" fill="#a50034" /><path d="M26 60V42h12v18Z" fill="#fff" /><path d="M4 33 32 8l28 25" fill="none" stroke="#000" strokeWidth="4" /></svg>
            <span className="absolute bottom-1 left-3 text-xs font-bold">{t("Hub LG")}</span>
            <span className="absolute bottom-1 right-3 text-xs font-bold">{t("Rumah anda")}</span>
            <div className="absolute inset-x-0 bottom-7 h-1 bg-ink/80" />
            <div className="lorry absolute bottom-6 w-36">
              <div className="absolute left-2 top-1.5 grid h-12 w-20 place-items-center rounded bg-white">
                {p?.images[0] ? <img src={p.images[0]} alt="" className="h-11 w-full object-contain" /> : <img src="img/logo.png" alt="" className="w-16" />}
              </div>
              <svg viewBox="0 0 144 80" className="w-full">
                <path d="M2 2h92v60H2Z" fill="none" stroke="#a50034" strokeWidth="5" />
                <path d="M96 22h28l18 22v18H96Z" fill="#a50034" /><path d="M102 28h19l11 15h-30Z" fill="#dbe7f3" />
                {[28, 116].map((x) => (
                  <g key={x} className="wheel" style={{ transformOrigin: `${x}px 66px` }}>
                    <circle cx={x} cy="66" r="12" fill="#000" /><circle cx={x} cy="66" r="4" fill="#fff" /><path d={`M${x} 56v20M${x - 10} 66h20`} stroke="#fff" strokeWidth="1.5" />
                  </g>
                ))}
              </svg>
            </div>
          </div>

          <p className="mt-3 text-sm text-graphite">{t("Ilustrasi. Selepas permohonan diluluskan, produk dihantar dan dipasang di rumah anda.")}</p>
          <a href={order.url} target="_blank" rel="noopener" onClick={onClose} className="btn mt-4 w-full">{t("Teruskan ke WhatsApp")}</a>
          <button onClick={onClose} className="link mt-3 block w-full text-center text-sm">{t("Tutup")}</button>
        </>
      )}
    </dialog>
  );
}
