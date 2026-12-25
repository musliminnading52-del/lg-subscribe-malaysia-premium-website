import { t } from "@/lib/i18n";
import { rm, serviceLabel, type Product } from "@/lib/catalog";
import { schedule, terms, type Offer } from "@/lib/pricing";
import { describe } from "@/lib/catalog";

const COLUMNS: [Offer, string][] = [["normal", "Biasa"], ["promo", "Promosi"], ["combo", "Combo"], ["tradein", "Trade-in"]];

/** Every verified price for one model, side by side. */
export default function AllPrices({ product: p }: { product: Product }) {
  const rows = p.plans.flatMap(({ service }) => terms(p.plans, service).map((term) => ({ service, term })));
  const outright = p.plans.filter((s) => s.prices.outright);
  if (!rows.length && !outright.length) return null;
  return (
    <section className="wrap py-10">
      <h2 className="h2">{t("Semua harga")}</h2>
      {rows.length > 0 && <p className="mt-3 text-sm text-graphite md:hidden">{t("Leret jadual ke kiri untuk lihat semua lajur.")}</p>}
      {rows.length > 0 && (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[46rem] text-left text-sm">
            <thead>
              <tr className="border-b-2 border-ink">
                <th className="py-3 pr-3">{t("Kontrak dan servis")}</th>
                {COLUMNS.map(([, label]) => <th key={label} className="p-3">{t(label)}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ service, term }) => (
                <tr key={service + term} className="border-b border-line align-top">
                  <th className="py-3 pr-3">{t("{n} tahun", { n: term })}<span className="block font-normal text-graphite">{serviceLabel(service)}</span></th>
                  {COLUMNS.map(([offer]) => {
                    const s = schedule(p.plans, { service, term, offer });
                    return <td key={offer} className="p-3">{!s ? t("Tiada") : s[1] ? describe(s) : <b>{rm(s[0].amount)}</b>}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {outright.map((s) => (
        <p key={s.service} className="mt-3 text-sm">{t("Outright (kad harga)")}{s.service.startsWith("Outright") ? "" : `, ${serviceLabel(s.service).toLowerCase()}`}: <b>{rm(s.prices.outright)}</b></p>
      ))}
      <p className="mt-3 text-xs text-graphite">{t("Harga sebulan dalam RM. Combo memerlukan 2 produk atau lebih; trade-in memerlukan unit lama.")}</p>
    </section>
  );
}
