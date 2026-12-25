"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { CATEGORIES, best, inCategory, models, rm, waGeneral, waProduct, type Product } from "@/lib/catalog";
import { LANGS, t, type Lang } from "@/lib/i18n";
import { Chat } from "./Manager";

const PAGES = [["home", "Home"], ["products", "All products"], ["calculator", "Combo calculator"]] as const;
const SECTIONS = [["how", "Cara melanggan"], ["faq", "Soalan lazim"], ["manager", "Showroom kami"]] as const;

type Props = { route: string; units: number; lang: Lang; onLang: (l: Lang) => void; product?: Product };

const item = "flex min-h-11 shrink-0 items-center gap-3 rounded-xl px-3 text-[15px] lg:min-h-9 lg:text-sm hover:bg-mist aria-[current=page]:bg-mist aria-[current=page]:font-bold aria-[current=page]:text-red";

function Menu({ route, units, lang, onLang, onPick }: Props & { onPick?: () => void }) {
  const current = (id: string) => (route === id ? ("page" as const) : undefined);
  return (
    <>
      <nav aria-label="Menu utama" data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {PAGES.map(([id, label]) => (
          <a key={id} href={`#${id}`} onClick={onPick} aria-current={current(id)} className={item}>{t(label)}{id === "calculator" && units > 0 && <span className="rounded-full bg-red px-2 text-xs font-bold text-white">{units}</span>}</a>
        ))}
        <p className="mb-1 mt-4 px-3 text-xs font-semibold text-graphite">{t("Kategori")}</p>
        {CATEGORIES.map((c) => {
          const count = models.filter((p) => inCategory(p, c.id)).length;
          return (
            <a key={c.id} href={`#${c.id}`} onClick={onPick} aria-current={current(c.id)} className={item}>
              <img src={`img/icons/${c.id}.svg`} alt="" width={24} height={24} className="size-6" />
              <span className="flex-1 leading-tight">{t(c.label)}</span>
              <span className="text-xs text-graphite">{count || t("Tanya")}</span>
            </a>
          );
        })}
        <div className="mt-4 border-t border-line pt-3">
          {SECTIONS.map(([id, label]) => (
            <a key={id} href={`#${id}`} onClick={onPick} aria-current={current(id)} className={item}>{t(label)}</a>
          ))}
        </div>
      </nav>
      <div className="space-y-2 border-t border-line p-3">
        <select value={lang} onChange={(e) => onLang(e.target.value as Lang)} aria-label={t("Bahasa")} className="field w-full cursor-pointer">
          {LANGS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
        <a href={waGeneral()} target="_blank" rel="noopener" className="btn w-full gap-2 !bg-[#1f7a46]"><Chat />{t("WhatsApp now")}</a>
      </div>
    </>
  );
}

const Brand = () => (
  <a href="#home" className="block leading-none">
    <img src="img/logo.png" alt="LG Subscribe" width={541} height={109} className="h-6 w-auto" />
    <span className="mt-1 block text-[11px] text-graphite">Ahmad Hanafi, LG Senior Manager</span>
  </a>
);

/** Fixed sidebar on wide screens; top bar, drawer and thumb bar on phones and tablets. */
export default function Sidebar(props: Props) {
  const { units, product } = props;
  const drawer = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => { if (open) drawer.current?.showModal(); else drawer.current?.close(); }, [open]);
  useEffect(() => { setOpen(false); }, [props.route]);
  const rent = product && best(product);
  const tab = "grid min-h-12 cursor-pointer place-content-center px-2 text-center text-xs font-semibold";

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-line bg-white lg:flex">
        <div className="px-6 py-5"><Brand /></div>
        <Menu {...props} />
      </aside>

      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b border-line bg-white/90 px-4 pb-2 pt-[calc(.5rem+env(safe-area-inset-top))] backdrop-blur-md lg:hidden">
        <Brand />
        <button className="min-h-11 cursor-pointer rounded-full bg-mist px-5 text-sm font-bold" aria-expanded={open} onClick={() => setOpen(true)}>{t("Menu")}</button>
      </header>

      <dialog ref={drawer} onClose={() => setOpen(false)} onClick={(e) => e.target === drawer.current && setOpen(false)} aria-label={t("Menu")} className="drawer m-0 h-dvh max-h-none w-[min(86vw,20rem)] bg-white p-0 text-ink backdrop:bg-black/50">
        {open && (
          <div className="flex h-full flex-col pt-[env(safe-area-inset-top)]">
            <div className="flex items-center justify-between gap-3 px-5 py-4">
              <Brand />
              <button className="min-h-11 cursor-pointer text-sm font-bold" onClick={() => setOpen(false)}>{t("Tutup")}</button>
            </div>
            <Menu {...props} onPick={() => setOpen(false)} />
          </div>
        )}
      </dialog>

      <div className="thumbbar fixed inset-x-0 bottom-0 z-30 flex items-center gap-1 border-t border-line bg-white px-3 pt-2 pb-[calc(.5rem+env(safe-area-inset-bottom))] lg:hidden">
        {product ? (
          <p className="min-w-0 flex-1 px-1 leading-tight">
            {rent && <><b className="text-xl">{rm(rent.segments[0].amount)}</b><span className="text-xs"> {t("/ bulan")}</span></>}
            <span className="block text-[11px] text-graphite">{rent?.segments[1] ? t("{m} bulan pertama, kemudian {a}.", { m: rent.segments[0].months, a: rm(rent.segments[1].amount) }) : product.model}</span>
          </p>
        ) : (
          <>
            <a href="#home" className={tab}>{t("Home")}</a>
            <button className={tab} onClick={() => setOpen(true)}>{t("Kategori")}</button>
            <a href="#calculator" className={tab}>{t("Combo")}{units > 0 && ` (${units})`}</a>
          </>
        )}
        <a href={product ? waProduct(product, rent?.plan, rent?.segments) : waGeneral()} data-product={product?.slug} target="_blank" rel="noopener" className={`btn gap-2 !bg-[#1f7a46] ${product ? "" : "ml-auto !px-5"}`}><Chat />WhatsApp</a>
      </div>
    </>
  );
}
