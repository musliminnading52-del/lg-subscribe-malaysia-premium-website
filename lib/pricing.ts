// All money rules live here. Source of truth: data/prices.json (parsed from the LG price card).
export type Service = { service: string; prices: Record<string, number> };
export type Term = 5 | 7;
export type Offer = "normal" | "promo" | "combo" | "tradein";
export type Plan = { service: string; term: Term; offer: Offer };
/** Consecutive monthly payments, e.g. 8 months at RM7 then 76 months at RM55. */
export type Segment = { months: number; amount: number };

export const OFFERS: Offer[] = ["promo", "normal", "combo", "tradein"];
/** Q1 promo window on the price card: 17/12/2026 – 31/03/2027, Malaysia time. */
const Q1_START = Date.parse("2026-12-17T00:00:00+08:00");
const Q1_END = Date.parse("2027-04-01T00:00:00+08:00");

export function schedule(services: Service[], plan: Plan, now = Date.now()): Segment[] | null {
  const p = services.find((s) => s.service === plan.service)?.prices;
  const t = plan.term;
  const normal = p?.[`orig${t}`];
  if (!p || normal === undefined) return null;
  const total = t * 12;
  const flat = (amount: number) => [{ months: total, amount }];
  const intro = (amount: number, months: number) => [
    { months, amount },
    { months: total - months, amount: normal },
  ];

  if (plan.offer === "normal") return flat(normal);
  if (plan.offer === "combo") return p[`combo${t}`] === undefined ? null : flat(p[`combo${t}`]);
  if (plan.offer === "tradein") return p[`trade${t}`] === undefined ? null : intro(p[`trade${t}`], 12);

  // "promo": TV special runs until further notice; everything else is the Q1 window.
  if (p[`special10_${t}`] !== undefined) return flat(p[`special10_${t}`]);
  if (now < Q1_START || now >= Q1_END) return null;
  for (const [key, amount] of Object.entries(p)) {
    const q88 = key.match(/^q88_(\d+)_(\d)$/);
    if (q88 && Number(q88[2]) === t) return intro(amount, Number(q88[1]));
  }
  for (const key of ["off20", "off14", "early5"]) {
    if (p[`${key}_${t}`] !== undefined) return flat(p[`${key}_${t}`]);
  }
  return null;
}

export const terms = (services: Service[], service: string): Term[] =>
  ([5, 7] as Term[]).filter((t) => services.find((s) => s.service === service)?.prices[`orig${t}`] !== undefined);

/** Lowest verified monthly price that needs no condition (no combo, no trade-in). */
export function headline(services: Service[], now = Date.now()): { plan: Plan; segments: Segment[] } {
  const all = services.flatMap(({ service }) =>
    terms(services, service).flatMap((term) =>
      (["promo", "normal"] as Offer[]).flatMap((offer) => {
        const plan = { service, term, offer };
        const segments = schedule(services, plan, now);
        return segments ? [{ plan, segments }] : [];
      }),
    ),
  );
  const cost = (s: Segment[]) => s.reduce((n, x) => n + x.months * x.amount, 0);
  return all.sort((a, b) => a.segments[0].amount - b.segments[0].amount || cost(a.segments) - cost(b.segments))[0];
}

export type Period = { from: number; to: number; total: number };

/** Combined monthly total for every stretch of months where it stays the same. */
export function periods(items: { segments: Segment[]; qty: number }[]): Period[] {
  const length = Math.max(0, ...items.map((i) => i.segments.reduce((n, s) => n + s.months, 0)));
  const out: Period[] = [];
  for (let month = 1; month <= length; month++) {
    const total = items.reduce((sum, { segments, qty }) => {
      let end = 0;
      const seg = segments.find((s) => month <= (end += s.months));
      return sum + (seg ? seg.amount * qty : 0);
    }, 0);
    const last = out.at(-1);
    if (last && last.total === total) last.to = month;
    else out.push({ from: month, to: month, total });
  }
  return out;
}
