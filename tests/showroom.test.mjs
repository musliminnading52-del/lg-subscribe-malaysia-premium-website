import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { benefits, care, suits, videos, CARE } from "../lib/care.ts";

const read = (f) => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url)));
const catalog = read("data/catalog.json");
const media = read("data/media.json");
const dict = read("data/i18n.json");
const jan = Date.parse("2027-01-15T12:00:00+08:00");
const model = (m) => catalog.find((p) => p.model.startsWith(m));
const keys = (list) => list.map((x) => x[0]);

test("every gallery and 3D file the site names exists on disk", () => {
  for (const [slug, m] of Object.entries(media)) for (const [src] of m.gallery) assert.ok(fs.existsSync(new URL(`../public/${src}`, import.meta.url)), `${slug} ${src}`);
  for (const f of ["washtower", "fridge"]) assert.ok(fs.existsSync(new URL(`../public/3d/${f}.glb`, import.meta.url)), f);
});

test("only the four models LG publishes no photo for lack a gallery", () => {
  const without = catalog.filter((p) => !media[p.slug]?.gallery.length).map((p) => p.model.split(".")[0]).sort();
  assert.deepEqual(without, ["FX1412S5GR", "GN-B312PQJB", "GXJB18HBGVC", "GXJB18HBGVR"]);
});

test("family fit follows capacity and type", () => {
  assert.ok(keys(suits(model("S3-Q09JAYPP"))).includes("Bilik tidur kecil, kira-kira 9 hingga 14 m²"));
  assert.ok(keys(suits(model("WT2520NHEGR"))).includes("Keluarga besar, termasuk toto dan selimut tebal"));
  assert.ok(keys(suits(model("RX10VHP3K."))).includes("Kering baju tanpa bergantung pada cuaca"));
  for (const p of catalog) assert.ok(care(p), `no care steps for ${p.model}`);
});

test("benefits never claim what the price plan does not have", () => {
  const titles = (p, now) => keys(benefits(p, now).map((b) => b.title));
  const tv = catalog.find((p) => p.kind === "tv" && p.plans.length && !p.plans.some((s) => s.prices.trade5 || s.prices.trade7));
  if (tv) assert.ok(!titles(tv, jan).includes("Trade-in: separuh harga untuk bulan 1 hingga 12"), tv.model);
  assert.ok(!titles(model("AS60GHBT0"), Date.parse("2027-05-01T00:00:00+08:00")).includes("Harga promosi tersedia sekarang"));
});

test("every model gets an official LG video or an honest empty state, never an unrelated one", () => {
  const guides = read("data/guides.json");
  for (const g of guides) assert.match(g.by, /\bLG\b/);
  for (const p of catalog) for (const v of videos(p, media[p.slug].videos)) {
    const g = guides.find((x) => x.id === v.id);
    assert.ok(v.exact || g.kinds.includes(p.kind), `${p.model} ${v.title}`);
  }
});

test("every derived phrase is translated", () => {
  const phrases = new Set();
  for (const p of catalog) for (const [k] of [...suits(p), ...benefits(p, jan).map((b) => b.title)]) phrases.add(k);
  for (const c of Object.values(CARE)) for (const k of [...c.use, ...c.clean]) phrases.add(k);
  for (const p of catalog) for (const k of [...care(p).use, ...care(p).clean]) phrases.add(k);
  for (const k of phrases) assert.ok(dict[k], k);
});
