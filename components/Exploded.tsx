"use client";
import { t } from "@/lib/i18n";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

// Photos are LG's own product images; the arrangement is illustrative.
const PARTS = [
  { id: "cover", name: "Cover luar 360°", does: "Lubang halus di sekeliling membolehkan udara disedut dari semua arah.", why: "Boleh diletakkan di tengah atau tepi bilik tanpa perlu hala ke satu arah." },
  { id: "motor", name: "Motor BLDC dan salur keluar", does: "Kipas menolak udara yang sudah ditapis keluar dari bahagian atas. Bunyi serendah 25 dB pada kelajuan rendah.", why: "Sesuai dibiarkan hidup di bilik tidur sepanjang malam." },
  { id: "sensor", name: "Sensor PM1.0 dan gas", does: "Mengesan habuk sehalus 1.0 mikron serta gas, dan lampu penunjuk bertukar antara 4 warna.", why: "Anda nampak keadaan udara rumah tanpa meneka, dan mod Auto melaraskan kelajuan." },
  { id: "filter", name: "360° Pet Filter (H13)", does: "Tiga lapisan: pre-filter menahan bulu dan habuk kasar, HEPA menahan zarah halus, penapis gas menyerap bau.", why: "Membantu rumah yang ada haiwan peliharaan, ahli alahan atau bau masakan." },
] as const;
type Part = (typeof PARTS)[number]["id"];

export default function Exploded({ teaser = false }: { teaser?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState<Part | null>(null);
  const [hover, setHover] = useState<Part | null>(null);
  const focus = hover ?? active;
  const part = PARTS.find((p) => p.id === (focus ?? "filter"))!;

  // Scroll opens the layers; scrolling back assembles the product again.
  useEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top+=64", end: "+=170%", pin: true, scrub: 0.6, invalidateOnRefresh: true } });
      tl.fromTo(".l-cover", { xPercent: 66, yPercent: 0 }, { xPercent: 0, yPercent: -3, duration: 1, ease: "power1.inOut" })
        .fromTo(".l-inner", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0.05)
        .fromTo(".l-filter", { opacity: 0, xPercent: -88, yPercent: -4, scale: 0.72 }, { opacity: 1, xPercent: 0, yPercent: 0, scale: 1, duration: 1, ease: "power1.inOut" }, 0.75)
        .fromTo(".tag", { opacity: 0, y: 10 }, { opacity: 1, y: 0, stagger: 0.12, duration: 0.3 }, 1.35)
        .to({}, { duration: 0.4 });
    });
    return () => mm.revert();
  }, []);

  const layer = (ids: Part[]) => `transition-[filter] duration-300 ${!focus || ids.includes(focus) ? "" : "brightness-[.35]"}`;
  const handlers = (id: Part) => ({ onMouseEnter: () => setHover(id), onMouseLeave: () => setHover(null), onClick: () => setActive(id) });

  return (
    <section ref={root} className="bg-ink text-white">
      <div className="wrap flex min-h-[calc(100svh-4rem)] flex-col justify-center gap-3 py-3 max-md:min-h-[calc(100svh-4rem-4.75rem)] md:gap-5 md:py-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="max-w-xl text-2xl font-extrabold md:text-[3.2rem]">{t("Lihat apa yang membersihkan udara anda")}</h2>
          <p className="max-w-sm text-sm text-white/65 max-md:sr-only md:text-base">{t("LG PuriCare 360° HIT. Skrol untuk buka lapisan, tekan nama bahagian untuk penerangan.")}</p>
        </div>

        <div className="relative mx-auto h-[28svh] w-full max-w-4xl md:h-[min(42svh,430px)]">
          <div className={`l-cover absolute left-[2%] top-[4%] h-[92%] w-[29%] cursor-pointer ${layer(["cover"])}`} {...handlers("cover")}>
            <img src="img/x-cover.webp" alt="Cover luar penapis udara" className="size-full object-contain" />
          </div>
          <div className="l-inner absolute left-[35%] top-[4%] h-[92%] w-[29%]">
            <img src="img/x-inner.webp" alt="Bahagian dalam penapis udara selepas cover dibuka" className={`size-full object-contain ${layer(["motor", "sensor"])}`} />
            {/* click targets on the photo: top outlet and sensor box */}
            <button aria-label="Motor dan salur keluar" className="absolute inset-x-[18%] top-0 h-[22%] cursor-pointer" {...handlers("motor")} />
            <button aria-label="Sensor" className="absolute inset-x-[30%] top-[38%] h-[18%] cursor-pointer" {...handlers("sensor")} />
          </div>
          <div className={`l-filter absolute right-0 top-[28%] h-[52%] w-[33%] cursor-pointer ${layer(["filter"])}`} {...handlers("filter")}>
            <img src="img/x-filter.webp" alt="360 darjah Pet Filter" className="size-full object-contain" />
          </div>
        </div>

        <div className="grid gap-x-10 gap-y-2 md:grid-cols-[1fr_1.1fr] md:gap-y-4">
          <div className="grid grid-cols-2 gap-x-5">
            {PARTS.map((p) => (
              <button key={p.id} aria-pressed={(focus ?? "filter") === p.id} className="tag cursor-pointer border-t-2 border-white/20 py-1.5 text-left text-xs font-bold md:py-2 text-white/60 aria-pressed:border-red aria-pressed:text-white md:text-base" onFocus={() => setActive(p.id)} {...handlers(p.id)}>
                {t(p.name)}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="min-h-24 md:min-h-28">
            <p className="text-sm md:text-lg">{t(part.does)}</p>
            <p className="mt-2 text-xs text-white/65 md:text-base">{t(part.why)}</p>
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-3 text-xs text-white/50">
          <p>{t("Ilustrasi berlapis menggunakan foto rasmi LG. Susunan dan skala bukan lukisan teknikal.")}</p>
          {teaser && <a href="#p-as60ghbt0-aml" className="link text-sm text-white">{t("Lihat butiran produk ini")}</a>}
        </div>
      </div>
    </section>
  );
}
