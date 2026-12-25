import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { headline, periods, schedule } from "../lib/pricing.ts";

const db = JSON.parse(fs.readFileSync(new URL("../data/prices.json", import.meta.url)));
const svc = (model) => Object.entries(db.find((r) => r.model === model).plans).map(([service, prices]) => ({ service, prices }));
const enquiry = (p) => ["soundbars", "dehumidifiers", "styler", "vacuum", "microwave"].includes(p.kind) || p.model === "GC-L257KQKR.AEPRLML";
const jan = Date.parse("2027-01-15T12:00:00+08:00");
const april = Date.parse("2027-04-01T00:00:00+08:00");
const purifier = svc("AS60GHBT0.AML");

test("intro price shows what follows it", () => {
  const h = headline(purifier, jan);
  assert.deepEqual(h.plan, { service: "Self Service (12M)", term: 7, offer: "promo" });
  assert.deepEqual(h.segments, [{ months: 8, amount: 7 }, { months: 76, amount: 55 }]);
});

test("Q1 promo disappears after 31/03/2027", () => {
  assert.equal(headline(purifier, april).segments[0].amount, 55);
  assert.equal(schedule(purifier, { service: "Self Service (12M)", term: 7, offer: "promo" }, april), null);
});

test("combined total changes when promos and contracts end", () => {
  const five = schedule(purifier, { service: "Self Service (12M)", term: 5, offer: "normal" }, jan);
  const seven = headline(purifier, jan).segments;
  assert.deepEqual(periods([{ segments: five, qty: 1 }, { segments: seven, qty: 2 }]), [
    { from: 1, to: 8, total: 99 },
    { from: 9, to: 60, total: 195 },
    { from: 61, to: 84, total: 110 },
  ]);
});

test("every model in the price card has a headline price", () => {
  for (const r of db) assert.ok(headline(svc(r.model), jan)?.segments[0].amount > 0, r.model);
});

test("the website lists every price card model, and every listing has a price", () => {
  const catalog = JSON.parse(fs.readFileSync(new URL("../data/catalog.json", import.meta.url)));
  for (const r of db) assert.ok(catalog.some((p) => p.model === r.model && p.plans.length), r.model);
  // Only the enquiry listings (no published price) may have none; they must not invent one.
  for (const p of catalog) assert.ok(p.plans.length || p.cash || enquiry(p), p.model);
  assert.equal(new Set(catalog.map((p) => p.slug)).size, catalog.length);
});

test("reviews carry a name, a star rating and text", () => {
  const r = JSON.parse(fs.readFileSync(new URL("../data/reviews.json", import.meta.url)));
  assert.ok(r.reviews.length <= r.total);
  for (const [name, stars, date, text] of r.reviews) assert.ok(name && stars >= 1 && stars <= 5 && /^\d{4}-\d{2}$/.test(date) && text, name);
  assert.equal(new Set(r.reviews.map((x) => x[0])).size, r.reviews.length);
});

test("no SKU is listed twice, and SKUs sharing a model code belong to one category", () => {
  const catalog = JSON.parse(fs.readFileSync(new URL("../data/catalog.json", import.meta.url)));
  assert.equal(new Set(catalog.map((p) => p.model)).size, catalog.length);
  const seen = new Map();
  for (const p of catalog) {
    const code = p.model.split(".")[0];
    assert.equal(seen.get(code) ?? p.category, p.category, p.model);
    seen.set(code, p.category);
  }
});

test("only air and water purifiers carry a cash price", () => {
  const catalog = JSON.parse(fs.readFileSync(new URL("../data/catalog.json", import.meta.url)));
  for (const p of catalog.filter(enquiry)) assert.ok(!p.plans.length && !p.cash && !p.was, p.model);
  for (const p of catalog.filter((p) => !enquiry(p) && p.kind !== "water" && p.kind !== "air-purifiers")) {
    assert.ok(!p.cash && !p.was && p.plans.length && !p.plans.some((s) => s.prices.outright), p.model);
  }
});

test("every phrase has English, Chinese and Tamil with the same placeholders", () => {
  const dict = JSON.parse(fs.readFileSync(new URL("../data/i18n.json", import.meta.url)));
  const marks = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join();
  for (const [key, row] of Object.entries(dict)) {
    assert.ok(row.length >= 3, key);
    for (const text of row) assert.ok(text && marks(text) === marks(key), `${key} -> ${text}`);
  }
  const dir = new URL("../components/", import.meta.url);
  for (const file of fs.readdirSync(dir)) {
    for (const [, key] of fs.readFileSync(new URL(file, dir), "utf8").matchAll(/\bt\("([^"]+)"/g)) assert.ok(dict[key], `${file}: ${key}`);
  }
});
