import { t } from "@/lib/i18n";
/* eslint-disable @next/next/no-img-element */
import { products, wa } from "@/lib/catalog";

// LG's own category icons. `route` is set only where at least one priced product exists.
export const ICONS: { id: string; label: string; route?: string }[] = [
  ["all", "All"], ["water", "Water Purifiers"], ["air-purifiers", "Air Purifiers"], ["air-conditioners", "Air Conditioners"],
  ["washers", "Washer & Dryers"], ["refrigerators", "Refrigerators"], ["tv", "TVs"], ["soundbars", "Soundbars"],
  ["dehumidifiers", "Dehumidifiers"], ["dishwashers", "Dishwashers"], ["styler", "Styler"], ["vacuum", "Vacuum Cleaners"], ["microwave", "Microwave Ovens"],
].map(([id, label]) => ({
  id, label,
  route: id === "all" ? "products" : products.some((p) => p.kind === id || p.category === id) ? id : undefined,
}));

export default function Categories() {
  return (
    <section className="wrap py-20 text-center">
      <img src="img/logo.png" alt="LG Subscribe" width={541} height={109} className="mx-auto h-12 w-auto" />
      <h2 className="h2 mt-5">{t("A Complete Home. Today.")}</h2>
      <p className="mt-3 text-graphite">{t("Pilih kategori produk.")}</p>
      <ul className="mt-10 flex flex-wrap justify-center gap-x-2 gap-y-6">
        {ICONS.map((c) => (
          <li key={c.id} className="w-[6.9rem] sm:w-32">
            <a href={c.route ? `#${c.route}` : wa(t("Assalammualaikum, saya ingin tanya harga LG Subscribe untuk {name}.", { name: t(c.label) }))} {...(c.route ? {} : { target: "_blank", rel: "noopener" })} className="group flex flex-col items-center">
              <span className="grid size-20 place-items-center rounded-full bg-mist transition-colors group-hover:bg-red/10">
                <img src={`img/icons/${c.id}.svg`} alt="" width={40} height={40} className={c.route ? "size-10" : "size-10 opacity-40"} />
              </span>
              <span className="mt-3 text-sm font-bold leading-tight group-hover:text-red">{t(c.label)}</span>
              {!c.route && <span className="mt-1 text-xs text-graphite underline">{t("Tanya harga")}</span>}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
