"use client";
import { getLang, t } from "@/lib/i18n";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { best, cash, hasCash, categoryName, describe, offerLabel, rm, serviceLabel, size, variantLabel, variants, waProduct, type Product } from "@/lib/catalog";
import AllPrices from "./AllPrices";
import Photo from "./Photo";
import { OFFERS, schedule, terms, type Plan } from "@/lib/pricing";
import Exploded from "./Exploded";

// Plain-language explanations, written for the one fully detailed sample page.
const STORIES: Record<string, { image: string; title: string; what: string; how: string; solves: string }[]> = {
  "as60ghbt0-aml": [
    { image: "img/as60ghbt0-aml-4.jpg", title: "Multi-Filtration System", what: "Tiga lapisan tapisan dalam satu filter 360°.", how: "Udara melalui pre-filter, kemudian HEPA, kemudian penapis gas berbahaya.", solves: "Habuk, alergen dan bau yang terperangkap dalam rumah tertutup. LG melaporkan 99.9% dalam ujian makmal mereka; keputusan sebenar bergantung pada keadaan bilik." },
    { image: "img/as60ghbt0-aml-5.jpg", title: "Pet Mode", what: "Mod khas untuk rumah yang ada kucing atau anjing.", how: "Aliran udara difokuskan ke bahagian bawah, tempat bulu berkumpul, dan penapis menyerap bau.", solves: "Bulu di lantai dan bau haiwan peliharaan di ruang tamu." },
  ],
};

export default function ProductDetail({ product: p, onAdd }: { product: Product; onAdd: (slug: string, plan: Plan) => void }) {
  const rent = best(p);
  const price = cash(p);
  const [plan, setPlan] = useState<Plan>(() => rent?.plan ?? { service: "", term: 5, offer: "normal" });
  const [image, setImage] = useState(0);
  const [added, setAdded] = useState(false);
  const segments = rent && (schedule(p.plans, plan) ?? rent.segments);

  const choose = (patch: Partial<Plan>) => {
    const next = { ...plan, ...patch };
    const available = terms(p.plans, next.service);
    if (!available.includes(next.term)) next.term = available[0];
    if (!schedule(p.plans, next)) next.offer = "normal";
    setPlan(next);
    setAdded(false);
  };

  const group = <T extends string | number>(label: string, values: T[], value: T, text: (v: T) => string, pick: (v: T) => void) => (
    <fieldset className="mt-5">
      <legend className="mb-2 text-sm font-bold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {values.map((v) => (
          <button key={v} aria-pressed={v === value} onClick={() => pick(v)} className="field cursor-pointer aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:font-bold aria-pressed:text-white">{text(v)}</button>
        ))}
      </div>
    </fieldset>
  );

  const offers = OFFERS.filter((offer) => schedule(p.plans, { ...plan, offer }));

  return (
    <>
      <div className="wrap pt-24"><a href={`#${p.category}`} className="link text-sm">{t("Kembali ke {name}", { name: t(categoryName(p.category)) })}</a></div>
      <div className="glass-bg">
      <section className="wrap grid gap-10 py-8 lg:grid-cols-[1.15fr_1fr] lg:items-start">
        <div className="min-w-0 lg:sticky lg:top-20">
          <div className="glass p-4">
          <div className="stage aspect-square !rounded-xl !bg-white">
            <Photo key={image} src={p.images[image]} alt={`${p.name}, gambar ${image + 1}`} className="size-full object-contain p-6" />
          </div>
          </div>
          {p.images.length > 1 && (
            <div className="mt-3 flex snap-x gap-3 overflow-x-auto pb-1">
              {p.images.map((src, i) => (
                <button key={src} onClick={() => setImage(i)} aria-pressed={i === image} aria-label={`Gambar ${i + 1}`} className="stage size-20 shrink-0 cursor-pointer snap-start border-2 border-transparent aria-pressed:border-ink">
                  <img src={src} alt="" className="size-full object-contain p-1" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="font-semibold text-red">{t(categoryName(p.category))}</p>
          <h1 className="mt-2 text-[clamp(2rem,4vw,3.25rem)] font-extrabold">{p.name}</h1>
          <p className="mt-2 text-graphite">{t("Model")} {p.model}{p.colour && `, ${t("warna {c}", { c: p.colour })}`}</p>
          {size(p).length > 0 && <p className="mt-2 font-bold">{t("Saiz: {size}", { size: size(p).join(", ") })}</p>}
          {variants(p).length > 1 && (
            <nav aria-label={t("Pilihan warna atau kod")} className="mt-4 flex flex-wrap gap-2">
              {variants(p).map((v) => (
                <a key={v.slug} href={`#p-${v.slug}`} aria-current={v.slug === p.slug ? "true" : undefined} className="field inline-flex items-center aria-[current=true]:border-ink aria-[current=true]:bg-ink aria-[current=true]:font-bold aria-[current=true]:text-white">{variantLabel(v)}</a>
              ))}
            </nav>
          )}
          <ul className="mt-5 grid gap-x-6 sm:grid-cols-2">
            {p.usps.map((u) => <li key={u} className="border-t border-line py-2 font-semibold">{t(u)}</li>)}
          </ul>

          <div className="glass mt-6 p-5 sm:p-7">
            {segments ? (
              <>
                <p className="text-sm text-graphite">{t("Sewa bulanan")}</p>
                <p className="text-6xl font-extrabold tracking-tight" aria-live="polite">{rm(segments[0].amount)}<span className="text-lg font-semibold"> {t("/ bulan")}</span></p>
                <p className="mt-2 font-semibold">{describe(segments)}.</p>
                {group(t("Tempoh kontrak"), terms(p.plans, plan.service), plan.term, (n) => t("{n} tahun", { n }), (term) => choose({ term }))}
                {group(t("Jenis servis"), p.plans.filter((s) => terms(p.plans, s.service).length).map((s) => s.service), plan.service, serviceLabel, (service) => choose({ service }))}
                {group(t("Tawaran"), offers, plan.offer, (o) => t(offerLabel[o]), (offer) => choose({ offer }))}
                {plan.offer === "combo" && <p className="mt-3 text-sm">{t("Harga combo memerlukan sekurang-kurangnya 2 produk (baru + baru, atau sedia ada + baru).")}</p>}
                {plan.offer === "tradein" && <p className="mt-3 text-sm">{t("50% untuk bulan 1 hingga 12 dengan trade-in. Syarat disahkan oleh sales manager.")}</p>}
              </>
            ) : (
              <p className="font-semibold">{t("Tiada plan sewa dipaparkan untuk model ini.")}</p>
            )}
            {hasCash(p) && (
              <div className="mt-6 border-t border-line pt-4">
                <p className="text-sm text-graphite">{price?.label ?? t("Harga cash")}</p>
                <p className="text-3xl font-extrabold">{price ? (price.from ? t("dari {a}", { a: rm(price.amount) }) : rm(price.amount)) : t("Tanya kami")}</p>
                {p.was && <p className="text-sm text-graphite">{t("Harga asal di lg.com:")} <s>{rm(p.was)}</s></p>}
              </div>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-5">
              <a href={waProduct(p, segments ? plan : undefined, segments)} data-product={p.slug} target="_blank" rel="noopener" className="btn">{t("WhatsApp to enquire")}</a>
              {segments && <button className="link" onClick={() => { onAdd(p.slug, plan); setAdded(true); }}>{t("Tambah ke combo")}</button>}
              {added && <a href="#calculator" className="link text-red">{t("Ditambah. Lihat calculator")}</a>}
            </div>
          </div>
          {p.note && <p className="mt-3 text-sm text-graphite">{getLang() === "ms" ? p.note : t("Sila sahkan harga dengan kami sebelum membuat keputusan.")}</p>}
        </div>
      </section>
      </div>

      <AllPrices product={p} />

      {p.slug === "as60ghbt0-aml" && <Exploded />}

      {STORIES[p.slug]?.map((s, i) => (
        <section key={s.title} className="wrap grid items-center gap-8 py-16 md:grid-cols-2">
          <img src={s.image} alt={s.title} loading="lazy" className={`w-full rounded-md ${i % 2 ? "md:order-2" : ""}`} />
          <div>
            <h2 className="text-3xl font-extrabold sm:text-4xl">{t(s.title)}</h2>
            {([["Apa fungsinya", s.what], ["Bagaimana ia berfungsi", s.how], ["Masalah yang diselesaikan", s.solves]] as const).map(([k, v]) => (
              <div key={k} className="mt-5"><h3 className="text-base font-bold">{t(k)}</h3><p className="mt-1 text-graphite">{t(v)}</p></div>
            ))}
          </div>
        </section>
      ))}

      <section className="wrap py-16">
        <h2 className="h2">{t("Spesifikasi")}</h2>
        {p.specs.length === 0 && <p className="mt-4 max-w-xl">{t("Jadual spesifikasi untuk model ini tiada pada halaman LG yang dijumpai.")}</p>}
        <div className="mt-8 max-w-3xl">
          {p.specs.map((g, i) => (
            <details key={g[0] as string} open={i === 0} className="border-b border-line">
              <summary className="cursor-pointer py-4 text-lg font-bold capitalize">{(g[0] as string).toLowerCase()}</summary>
              <dl className="pb-4">
                {(g[1] as string[][]).map(([k, v]) => (
                  <div key={k} className="grid grid-cols-2 gap-4 border-t border-line py-2 text-[15px]"><dt className="text-graphite">{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
            </details>
          ))}
        </div>
        <a href={p.url} target="_blank" rel="noopener" className="link mt-6 inline-block">{t("Halaman produk rasmi LG Malaysia")}</a>
      </section>
    </>
  );
}
