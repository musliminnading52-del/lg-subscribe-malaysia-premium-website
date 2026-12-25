// data/catalog.json -> docs/senarai-harga.csv (one row per model).  usage: node scripts/price_list.mjs
import fs from "node:fs";
import { headline, schedule, terms } from "../lib/pricing.ts";

const q = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
const rows = JSON.parse(fs.readFileSync("data/catalog.json")).map((p) => {
  const h = p.plans.length ? headline(p.plans) : null;
  const normal = (t) => Math.min(...p.plans.filter((s) => terms(p.plans, s.service).includes(t)).map((s) => schedule(p.plans, { service: s.service, term: t, offer: "normal" })[0].amount));
  const n = (t) => (Number.isFinite(normal(t)) ? normal(t) : "");
  const [a, b] = h?.segments ?? [];
  const outright = p.plans.flatMap((s) => (s.prices.outright ? [s.prices.outright] : []));
  return [p.category, p.model, p.name, p.source === "card" ? "Kad harga" : "lg.com", a ? (b ? `RM${a.amount} x ${a.months} bulan, kemudian RM${b.amount}` : `RM${a.amount}`) : "", n(5), n(7), p.cash ?? "", outright.length ? Math.min(...outright) : ""].map(q).join(",");
});
fs.writeFileSync("docs/senarai-harga.csv", "\ufeffKategori,Model,Nama,Sumber sewa,Sewa terendah,Sewa biasa 5 tahun (RM),Sewa biasa 7 tahun (RM),Cash lg.com (RM),Outright kad harga (RM)\n" + rows.join("\n") + "\n");
console.log(rows.length, "rows");
