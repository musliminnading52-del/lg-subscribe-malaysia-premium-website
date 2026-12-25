import data from "@/data/catalog.json";
import media from "@/data/media.json";
import { t } from "./i18n";
import { headline, type Plan, type Segment, type Service } from "./pricing";

export type Product = {
  slug: string;
  model: string;
  name: string;
  category: string;
  kind: string;
  cash: number | null;
  was: number | null;
  source: "card" | "lg";
  note: string | null;
  usps: string[];
  colour: string | null;
  url: string;
  images: string[];
  specs: (string | string[][])[][];
  plans: Service[];
};

const galleries = media as unknown as Record<string, { gallery: [string, string][]; videos: { id: string; title: string; by: string }[]; manual: string | null }>;
/** LG's own gallery replaces the single listing photo wherever LG publishes one. */
export const products = (data as unknown as Product[]).map((p) => {
  const photos = galleries[p.slug]?.gallery.map(([src]) => src);
  return photos?.length ? { ...p, images: photos } : p;
});
/** The owner's manual LG links for this exact model, where there is one. */
export const manualUrl = (p: Product) => galleries[p.slug]?.manual;
export const pageVideos = (p: Product) => galleries[p.slug]?.videos ?? [];
export const bySlug = (slug: string) => products.find((p) => p.slug === slug);

/** Model code without colour or channel suffix. One listing per code; every SKU stays selectable inside it. */
export const code = (p: Product) => p.model.split(".")[0];
export const variants = (p: Product) => products.filter((x) => code(x) === code(p));
export const models = products.filter((p, i) => products.findIndex((x) => code(x) === code(p)) === i);
export const variantLabel = (p: Product) => p.colour ?? p.name.match(/, ([^,]+)$/)?.[1] ?? p.model.split(".")[1];

/** Capacity or screen size from the name, then width x height x depth from LG's spec table. */
export function size(p: Product): string[] {
  const capacity = p.name.match(/\d+(\.\d+)?\s*(inch|″)|\d+(\/\d+)?(\.\d+)?\s*kg|\d\.\d\s*HP|\b\d{2,3}\s*L\b/i)?.[0];
  const dimension = p.specs.flatMap((g) => g[1] as string[][]).find(([k]) => /dimension/i.test(k) && !/pack|ship|carton|door/i.test(k));
  return [capacity, dimension && `${dimension[1]} mm ${t("(L x T x D)")}`].filter((x): x is string => Boolean(x));
}

/** Every LG Subscribe category (LG's own list and icons). Some have no published price yet. */
export const CATEGORIES = ([
  ["refrigerators", "Refrigerators"],
  ["washers", "Washer & Dryers"],
  ["water", "Water Purifiers"],
  ["air-purifiers", "Air Purifiers"],
  ["air-conditioners", "Air Conditioners"],
  ["tv", "TVs"],
  ["dishwashers", "Dishwashers"],
  ["soundbars", "Soundbars"],
  ["dehumidifiers", "Dehumidifiers"],
  ["styler", "Styler"],
  ["vacuum", "Vacuum Cleaners"],
  ["microwave", "Microwave Ovens"],
] as const).map(([id, label]) => ({ id: id as string, label: label as string }));
export const inCategory = (p: Product, id: string) => id === "products" || p.category === id || p.kind === id;
/** "air" covers purifiers and air conditioners; product pages link back to it. */
export const categoryName = (id: string) => (id === "air" ? "Air solutions" : CATEGORIES.find((c) => c.id === id)?.label ?? id);

export const serviceLabel = (s: string) =>
  t({
    "Regular Service (6M)": "Servis lawatan setiap 6 bulan",
    "Regular Service (12M)": "Servis lawatan setiap 12 bulan",
    "Regular Service (24M)": "Servis lawatan setiap 24 bulan",
    "Combine Service (6M/12M)": "Servis gabungan (6M/12M)",
    "Self Service (6M)": "Self-service (6M)",
    "Self Service (12M)": "Self-service (12M)",
    "Warranty With No Service": "Warranty sahaja, tiada servis berkala",
    "Regular Visit (24M)": "Lawatan setiap 24 bulan",
  }[s] ?? s);

export const offerLabel = { promo: "Harga promosi", normal: "Harga biasa", combo: "Harga combo", tradein: "Trade-in" };

export const rm = (n: number) => `RM${n.toLocaleString("en-MY")}`;

export function describe(segments: Segment[]) {
  const [first, next] = segments;
  return next
    ? t("{a} untuk {m} bulan pertama, kemudian {b}", { a: rm(first.amount), m: first.months, b: rm(next.amount) })
    : t("{a} sebulan sepanjang kontrak", { a: rm(first.amount) });
}

/** Cheapest unconditional rental, or undefined for products LG does not rent. */
export const best = (p: Product): { plan: Plan; segments: Segment[] } | undefined => (p.plans.length ? headline(p.plans) : undefined);

/** Only air and water purifiers show a cash price; everything else is rental only. */
export const hasCash = (p: Product) => p.kind === "water" || p.kind === "air-purifiers";

/** Cash price: lg.com's selling price, otherwise the price card's outright figure. */
export function cash(p: Product): { amount: number; label: string; from: boolean } | null {
  if (!hasCash(p)) return null;
  if (p.cash) return { amount: p.cash, label: t("Harga cash di lg.com"), from: false };
  const outright = [...new Set(p.plans.flatMap((s) => (s.prices.outright ? [s.prices.outright] : [])))];
  return outright.length ? { amount: Math.min(...outright), label: t("Harga outright (kad harga)"), from: outright.length > 1 } : null;
}

export const WA_NUMBER = "601137189770";
export const wa = (text: string) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
export const waGeneral = () => wa(t("Assalammualaikum, saya berminat dengan LG Subscribe. Boleh bantu saya untuk penerangan lanjut?"));
export const waProduct = (p: Product, plan?: Plan, segments?: Segment[]) => {
  const c = cash(p);
  const lines = [
    t(segments ? "Assalammualaikum, saya berminat dengan LG Subscribe." : "Assalammualaikum, saya berminat dengan produk LG ini."),
    `${t("Product")}: ${p.name}`,
    `${t("Model")}: ${p.model}`,
    plan && segments && `${t("Monthly Price")}: ${describe(segments)}`,
    plan && segments && `${t("Plan")}: ${t("{n} tahun", { n: plan.term })}, ${serviceLabel(plan.service)}, ${t(offerLabel[plan.offer])}`,
    c && `${c.label}: ${c.from ? t("dari {a}", { a: rm(c.amount) }) : rm(c.amount)}`,
    t("Saya ingin mendapatkan maklumat lanjut."),
  ];
  return wa(lines.filter(Boolean).join("\n"));
};

export const MAPS_URL = "https://share.google/Ij24mcssMBHLELa7i";
export const LG_URL = "https://www.lg.com/my/lg-subscribe/";
