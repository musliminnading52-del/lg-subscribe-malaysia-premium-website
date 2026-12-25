// Family fit, subscription benefits, care steps and videos, all derived from a product's verified data.
import guides from "../data/guides.json" with { type: "json" };
import type { Product } from "./catalog";
import { schedule, terms } from "./pricing.ts";

/** A phrase key for data/i18n.json plus the values to fill in. */
export type Phrase = [key: string, values?: Record<string, string | number>];

const spec = (p: Product, pattern: RegExp) => p.specs.flatMap((g) => g[1] as string[][]).find(([k]) => pattern.test(k))?.[1];
const number = (p: Product, pattern: RegExp) => Number(p.name.match(pattern)?.[1] ?? 0);
const has = (p: Product, pattern: RegExp) => pattern.test(`${p.name} ${p.usps.join(" ")}`);

/** Who the product suits. Sizes are rules of thumb and the page says so. */
export function suits(p: Product): Phrase[] {
  const out: Phrase[] = [];
  if (p.kind === "refrigerators") {
    const litres = number(p, /(\d{3})\s*L\b/i);
    if (litres) out.push([litres <= 350 ? "Isi rumah 1 hingga 3 orang" : litres <= 550 ? "Isi rumah 3 hingga 5 orang" : "Keluarga besar, 5 orang ke atas"]);
    if (has(p, /side[- ]by[- ]side|french door/i)) out.push(["Sesuai untuk yang beli barang dapur secara pukal"]);
  }
  if (p.kind === "washers") {
    const dryerOnly = has(p, /dryer/i) && !has(p, /washer|washtower|wash/i);
    const kg = number(p, /(\d+(?:\.\d+)?)(?:\/\d+)?\s*kg/i);
    if (dryerOnly) out.push(["Kering baju tanpa bergantung pada cuaca"]);
    else if (kg) out.push([kg <= 11 ? "Isi rumah 1 hingga 4 orang" : kg <= 17 ? "Isi rumah 4 hingga 7 orang" : "Keluarga besar, termasuk toto dan selimut tebal"]);
    if (has(p, /washer dryer|washtower|\d+\/\d+\s*kg/i)) out.push(["Rumah yang kurang ruang jemur"]);
    if (has(p, /washtower|stack/i)) out.push(["Jimat ruang lantai, pengering di atas"]);
  }
  if (p.kind === "air-conditioners") {
    const hp = number(p, /(\d\.\d)\s*HP/i);
    const room: Record<number, string> = { 1: "Bilik tidur kecil, kira-kira 9 hingga 14 m²", 1.5: "Bilik tidur utama, kira-kira 14 hingga 23 m²", 2: "Ruang tamu sederhana, kira-kira 23 hingga 33 m²", 2.5: "Ruang tamu besar, kira-kira 33 hingga 42 m²" };
    if (room[hp]) out.push([room[hp]]);
  }
  if (p.kind === "air-purifiers") {
    const area = spec(p, /recommended area/i);
    if (area) out.push(["Bilik sehingga kira-kira {a} m²", { a: area }]);
    if (has(p, /pet/i)) out.push(["Rumah ada kucing atau anjing"]);
  }
  if (p.kind === "water") {
    if (has(p, /under-?sink|ATOM-U/i) || p.model.startsWith("WU")) out.push(["Pasang bawah sinki, kaunter kekal lapang"]);
    else out.push(["Dapur dengan ruang kaunter yang kecil"]);
    if (has(p, /hot/i)) out.push(["Air panas dan sejuk tanpa perlu masak air"]);
  }
  if (p.kind === "tv") {
    const inches = number(p, /(\d{2})\s*(?:inch|″)/i);
    if (p.model.startsWith("32LX")) out.push(["Skrin yang dibawa dari bilik ke dapur"]);
    else if (inches) out.push(["Jarak tontonan kira-kira {a} hingga {b} m", { a: (inches * 0.0254 * 1.2).toFixed(1), b: (inches * 0.0254 * 1.6).toFixed(1) }]);
  }
  if (p.kind === "dishwashers") {
    const places = spec(p, /place settings/i);
    if (places) out.push(["Muat {n} set pinggan mangkuk, sesuai untuk keluarga", { n: places }]);
  }
  if (p.kind === "dehumidifiers") out.push(["Rumah lembap, terutama musim tengkujuh"]);
  if (p.kind === "styler") out.push(["Segarkan pakaian kerja antara basuhan"]);
  if (p.kind === "vacuum") out.push(["Pembersihan harian tanpa wayar"]);
  if (p.kind === "soundbars") out.push(["Bunyi lebih penuh untuk TV ruang tamu"]);
  if (p.kind === "microwave") out.push([number(p, /(\d{2})\s*L\b/i) <= 30 ? "Ketuhar padat untuk isi rumah kecil" : "Ketuhar lebih besar untuk keluarga"]);
  if (spec(p, /child (safety )?lock/i) === "Yes") out.push(["Ada kunci keselamatan kanak-kanak"]);
  return out;
}

export type Benefit = { icon: "wallet" | "shield" | "tools" | "self" | "combo" | "tag" | "swap" | "phone" | "home"; title: Phrase };

/** Only benefits this model's own price plans (or LG's published terms) support. */
export function benefits(p: Product, now = Date.now()): Benefit[] {
  if (!p.plans.length) return [];
  const services = p.plans.map((s) => s.service);
  const every = p.plans.flatMap((s) => terms(p.plans, s.service).map((term) => ({ service: s.service, term })));
  const months = [...new Set(services.filter((s) => /Regular|Combine/.test(s)).flatMap((s) => s.match(/\d+(?=M)/g) ?? []).map(Number))].sort((a, b) => a - b);
  const out: Benefit[] = [
    { icon: "wallet", title: ["Tiada bayaran pendahuluan semasa memohon"] },
    { icon: "shield", title: ["Warranty dan servis sepanjang tempoh langganan, mengikut plan"] },
  ];
  if (months.length) out.push({ icon: "tools", title: ["Pilihan servis juruteknik, sela {m} bulan", { m: months.join(" / ") }] });
  if (services.some((s) => s.startsWith("Self"))) out.push({ icon: "self", title: ["Pilihan self-service, jaga sendiri ikut jadual"] });
  const saving = p.plans.flatMap((s) => ([5, 7] as const).map((t) => (s.prices[`combo${t}`] === undefined ? 0 : s.prices[`orig${t}`] - s.prices[`combo${t}`])));
  if (Math.max(...saving) > 0) out.push({ icon: "combo", title: ["Harga combo jimat {a} sebulan bila langgan 2 produk atau lebih", { a: `RM${Math.max(...saving)}` }] });
  if (every.some((x) => schedule(p.plans, { ...x, offer: "promo" }, now))) out.push({ icon: "tag", title: ["Harga promosi tersedia sekarang"] });
  if (every.some((x) => schedule(p.plans, { ...x, offer: "tradein" }, now))) out.push({ icon: "swap", title: ["Trade-in: separuh harga untuk bulan 1 hingga 12"] });
  if (has(p, /thinq/i) || /yes/i.test(spec(p, /thinq/i) ?? "")) out.push({ icon: "phone", title: ["Kawal dari telefon dengan LG ThinQ"] });
  out.push({ icon: "home", title: ["Produk kekal dengan anda selepas kontrak tamat"] });
  return out;
}

/** General care steps per product type. The owner's manual for the exact model comes first. */
export const CARE: Record<string, { use: string[]; clean: string[] }> = {
  water: {
    use: ["Pilih suhu dan isipadu pada panel sebelum tekan keluarkan air.", "Jika lama tidak digunakan, biarkan air mengalir seketika sebelum minum."],
    clean: ["Lap badan dan muncung air dengan kain lembut yang lembap.", "Kosongkan dan basuh dulang titisan dengan kerap.", "Tukar penapis mengikut jadual plan anda atau lampu penunjuk."],
  },
  "air-purifiers": {
    use: ["Letak di ruang terbuka, jangan halang salur masuk dan keluar udara.", "Guna mod Auto supaya kelajuan ikut kualiti udara."],
    clean: ["Vakum pre-filter dan bahagian luar kira-kira setiap 2 minggu.", "Jangan basuh penapis HEPA atau penapis bau.", "Selepas tukar penapis, set semula penunjuk penapis."],
  },
  "air-conditioners": {
    use: ["Set sekitar 24°C dan tutup pintu serta tingkap untuk jimat tenaga.", "Guna pemasa waktu tidur."],
    clean: ["Cuci penapis habuk unit dalam kira-kira setiap 2 minggu dan keringkan sebelum pasang semula.", "Jangan sembur air pada unit dalam.", "Jika menitis, berbau atau kurang sejuk, tempah servis."],
  },
  washers: {
    use: ["Asingkan baju ikut warna dan jenis fabrik.", "Guna sabun HE mengikut sukatan, jangan berlebihan.", "Jangan isi dram terlalu padat."],
    clean: ["Jalankan kitaran Tub Clean sebulan sekali.", "Biarkan pintu dan laci sabun terbuka sedikit selepas basuh.", "Bersihkan penapis pam dari semasa ke semasa."],
  },
  refrigerators: {
    use: ["Sejukkan makanan panas sebelum disimpan.", "Jangan halang lubang udara di dalam peti.", "Tinggalkan ruang di belakang dan sisi untuk pengudaraan."],
    clean: ["Lap rak dan laci dengan kain lembut dan sabun lembut.", "Bersihkan getah pintu supaya rapat.", "Jangan guna pencuci kasar atau peluntur."],
  },
  tv: {
    use: ["Kurangkan cahaya terus pada skrin.", "Kemas kini perisian webOS apabila diminta."],
    clean: ["Matikan TV sebelum dibersihkan.", "Lap skrin perlahan dengan kain mikrofiber kering.", "Jangan sembur cecair terus pada skrin."],
  },
  soundbars: {
    use: ["Letakkan di bawah atau di depan TV tanpa menghalang pembesar suara.", "Sambung dengan HDMI ARC jika TV menyokongnya."],
    clean: ["Lap perlahan dengan kain lembut yang kering.", "Jangan sembur cecair pada pembesar suara."],
  },
  dehumidifiers: {
    use: ["Tutup pintu dan tingkap semasa digunakan.", "Jarakkan dari dinding supaya udara boleh lalu."],
    clean: ["Kosongkan tangki air apabila penuh.", "Cuci penapis udara secara berkala dan keringkan sebelum dipasang."],
  },
  styler: {
    use: ["Kosongkan poket dan gantung pakaian dengan kemas.", "Isi tangki air bersih sebelum program wap."],
    clean: ["Kosongkan tangki air buangan selepas guna.", "Bersihkan penapis lint dengan kerap."],
  },
  vacuum: {
    use: ["Cas penuh sebelum kerja besar.", "Jangan sedut air atau bara."],
    clean: ["Kosongkan bekas habuk selepas guna.", "Cuci penapis mengikut manual dan pastikan kering sebelum dipasang."],
  },
  microwave: {
    use: ["Guna bekas yang selamat untuk gelombang mikro.", "Jangan masukkan logam atau kerajang."],
    clean: ["Lap bahagian dalam dengan kain lembap selepas guna.", "Cuci pinggan putar dengan sabun lembut."],
  },
  dishwashers: {
    use: ["Buang sisa makanan sebelum disusun.", "Guna sabun khas mesin basuh pinggan sahaja."],
    clean: ["Cuci penapis di bahagian bawah dengan kerap.", "Periksa lubang lengan semburan supaya tidak tersumbat.", "Lap getah pintu dengan kain lembap."],
  },
};
/** Dryers share the washer category but need their own steps. */
const DRYER = {
  use: ["Keluarkan barang dalam poket sebelum dikeringkan.", "Jangan isi dram terlalu padat."],
  clean: ["Bersihkan penapis lint selepas setiap kali guna.", "Kosongkan tangki air jika tidak disambung ke paip buang."],
};
export const care = (p: Product) => (/^(RX|PRX|VD)/.test(p.model) ? DRYER : CARE[p.kind]);

export type Guide = { id: string; title: string; by: string; for: "use" | "care" | "service"; exact: boolean };

/** Videos from the model's own LG page first, then LG's official guides for this type of product. */
export function videos(p: Product, fromPage: { id: string; title: string; by: string }[]): Guide[] {
  const list = guides as { id: string; title: string; by: string; for: Guide["for"]; kinds: string[]; models: string[] }[];
  const own = fromPage.map((v) => ({ ...v, for: list.find((g) => g.id === v.id)?.for ?? ("use" as const), exact: true }));
  const general = list
    .filter((g) => g.kinds.includes(p.kind) && (!g.models.length || g.models.some((m) => p.model.startsWith(m))) && !own.some((v) => v.id === g.id))
    .map((g) => ({ id: g.id, title: g.title, by: g.by, for: g.for, exact: false }));
  return [...own, ...general];
}

export const supportUrl = (p: Product) => `https://www.lg.com/my/support/product-support/cs-${p.model}`;
