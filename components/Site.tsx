"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CATEGORIES, LG_URL, MAPS_URL, bySlug, waGeneral, best } from "@/lib/catalog";
import type { Plan } from "@/lib/pricing";
import { CategoryGrid, Hero, Rooms } from "./Showroom";
import { Benefits, Faq, HowItWorks } from "./Info";
import Catalogue from "./Catalogue";
import ProductDetail from "./ProductDetail";
import Exploded from "./Exploded";
import Reviews from "./Reviews";
import Delivery, { type Order } from "./Delivery";
import Manager from "./Manager";
import Sidebar from "./Sidebar";
import { LANGS, setLang, t, type Lang } from "@/lib/i18n";
import Calculator, { type Item } from "./Calculator";

gsap.registerPlugin(ScrollTrigger);

export default function Site() {
  const [route, setRoute] = useState("home");
  const [cart, setCart] = useState<Item[]>([]);
  const [order, setOrder] = useState<Order | null>(null);
  const [lang, choose] = useState<Lang>("ms");
  setLang(lang); // before any child renders
  const switchLang = (next: Lang) => {
    choose(next);
    try { localStorage.setItem("lgs-lang", next); } catch {}
  };
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("lgs-lang");
      if (LANGS.some(([id]) => id === saved)) choose(saved as Lang);
    } catch {}
  }, []);
  const lenis = useRef<Lenis | null>(null);

  // One Lenis instance, driven by GSAP's ticker so ScrollTrigger and smooth scroll never disagree.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const l = new Lenis();
    lenis.current = l;
    l.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); l.destroy(); lenis.current = null; };
  }, []);

  useEffect(() => {
    const read = () => setRoute(location.hash.slice(1) || "home");
    read();
    addEventListener("hashchange", read);
    try {
      const saved: Item[] = JSON.parse(localStorage.getItem("lgs-combo") ?? "[]");
      setCart(saved.filter((i) => bySlug(i.slug)?.plans.length));
    } catch {}
    return () => removeEventListener("hashchange", read);
  }, []);

  // Every WhatsApp link plays the delivery scene first; its button is a normal link, so nothing is popup-blocked.
  useEffect(() => {
    const intercept = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="https://wa.me/"]');
      if (!a || a.closest("dialog") || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      setOrder({ url: a.href, slug: a.dataset.product });
    };
    document.addEventListener("click", intercept, true);
    return () => document.removeEventListener("click", intercept, true);
  }, []);

  const update = (next: Item[]) => {
    setCart(next);
    try { localStorage.setItem("lgs-combo", JSON.stringify(next)); } catch {}
  };
  const add = (slug: string, plan?: Plan) => {
    const existing = cart.find((i) => i.slug === slug);
    update(existing
      ? cart.map((i) => (i === existing ? { ...i, qty: Math.min(9, i.qty + 1) } : i))
      : [...cart, { slug, plan: plan ?? best(bySlug(slug)!)!.plan, qty: 1 }]);
  };

  // The showroom adds several products at once; ones already in the combo are left as they are.
  const addAll = (items: { slug: string; plan: Plan }[]) =>
    update([...cart, ...items.filter((i) => !cart.some((c) => c.slug === i.slug)).map((i) => ({ ...i, qty: 1 }))]);

  const product = route.startsWith("p-") ? bySlug(route.slice(2)) : undefined;
  // "Home" follows lg.com/my/lg-subscribe; the catalogue is its own page, like LG's "all" listing.
  const listing = route === "products" || route === "air" || CATEGORIES.some((c) => c.id === route);
  const view = product ? product.slug : listing ? route : "home";

  // Section links scroll; product links open at the top.
  const go = () => {
    ScrollTrigger.refresh();
    const target = product || listing || route === "home" ? 0 : document.getElementById(route);
    if (target === null) return;
    if (lenis.current) {
      lenis.current.resize(); // the page height just changed; Lenis would otherwise clamp to the old one
      lenis.current.scrollTo(target, { immediate: Boolean(product) || listing });
    }
    else if (typeof target === "number") scrollTo(0, target);
    else target.scrollIntoView();
  };
  // Same page: scroll now. New page: scroll once it has faded in, so the target position is final.
  const shown = useRef(view);
  useEffect(() => { if (shown.current === view) go(); }, [route]); // eslint-disable-line

  const units = cart.reduce((n, i) => n + i.qty, 0);

  return (
    <MotionConfig reducedMotion="user">
      <Fragment key={lang}>
      <Sidebar route={route} units={units} lang={lang} onLang={switchLang} product={product} />
      <div className="lg:pl-64">
      <AnimatePresence mode="wait">
        <motion.main key={view} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onAnimationComplete={(to) => { if ((to as { opacity: number }).opacity === 1) { shown.current = view; go(); } }}>
          {product ? (
            <ProductDetail product={product} onAdd={add} />
          ) : listing ? (
            <Catalogue route={route} onAdd={add} cart={cart} />
          ) : (
            <>
              <Hero />
              <Rooms onAdd={addAll} />
              <CategoryGrid />
              <Reviews />
              <Benefits />
              <Exploded teaser />
              <HowItWorks />
              <Calculator cart={cart} onChange={update} onAdd={add} />
              <Faq />
            </>
          )}
          <Manager />
        </motion.main>
      </AnimatePresence>

      <footer className="bg-ink pb-28 pt-16 text-sm text-white/70 lg:pb-12">
        <div className="wrap grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="text-2xl font-extrabold text-white">LG Subscribe</p>
            <p className="mt-3 max-w-md">{t("Laman jualan dan maklumat produk yang diuruskan oleh Ahmad Hanafi, LG Senior Manager di Lotus Kota Bharu, Kelantan. Ini bukan laman web korporat rasmi LG.")}</p>
            <a className="link mt-4 inline-block text-white" href={LG_URL} target="_blank" rel="noopener">{t("Laman rasmi LG Malaysia")}</a>
          </div>
          <div>
            <p className="mb-3 font-bold text-white">{t("Produk")}</p>
            {CATEGORIES.map((c) => <a key={c.id} href={`#${c.id}`} className="block py-1 hover:text-white">{t(c.label)}</a>)}
            <a href="#calculator" className="block py-1 hover:text-white">{t("Combo calculator")}</a>
          </div>
          <div>
            <p className="mb-3 font-bold text-white">{t("Pertanyaan")}</p>
            <a href={waGeneral()} target="_blank" rel="noopener" className="block py-1 hover:text-white">WhatsApp 011-3718 9770</a>
            <a href={MAPS_URL} target="_blank" rel="noopener" className="block py-1 hover:text-white">{t("Arah ke kedai")}</a>
          </div>
        </div>
        <div className="wrap mt-10 space-y-2 border-t border-white/15 pt-6 text-xs">
          <p>{t("Langganan tertakluk kepada kelulusan kredit dan terma LG Subscribe. Penamatan awal kontrak dikenakan caj. Harga mengikut kad harga Januari 2027; harga promosi Q1 sah 17/12/2026 hingga 31/03/2027. Semua harga perlu disahkan oleh sales manager.")}</p>
          <p>{t("Privasi: laman ini tidak mengumpul borang atau data peribadi. Senarai combo disimpan dalam pelayar anda sahaja. Apabila anda menghubungi kami, perbualan berlaku di WhatsApp.")}</p>
        </div>
      </footer>

      </div>
      <Delivery order={order} onClose={() => setOrder(null)} />
      </Fragment>
    </MotionConfig>
  );
}
