import data from "@/data/reviews.json";
import { getLang, t } from "@/lib/i18n";
import { Head } from "./Home";

const month = (d: string) => new Date(`${d}-15`).toLocaleDateString(`${getLang()}-MY`, { month: "long", year: "numeric" });
type Review = (typeof data.reviews)[number];

const Ribbon = ({ items, reverse }: { items: Review[]; reverse?: boolean }) => (
  <div className="ribbon overflow-hidden border-y border-ink bg-white text-ink">
    <div className={`track flex w-max items-center ${reverse ? "[animation-direction:reverse]" : ""}`}>
      {[0, 1].map((copy) => (
        <ul key={copy} aria-hidden={copy === 1} className="flex items-center">
          {items.map(([name, , , text]) => (
            <li key={String(name)} className="flex items-center gap-4 whitespace-nowrap py-3 pr-10 uppercase">
              <span aria-hidden="true" className="grid size-12 shrink-0 place-content-center rounded-full bg-red text-lg font-extrabold text-white">{[...String(name)][0]}</span>
              <span className="text-lg"><em className="font-extrabold">{text}</em> — {name}</span>
            </li>
          ))}
        </ul>
      ))}
    </div>
  </div>
);

/** Every Google review that has text, word for word. Short ones run on the ribbons; all of them are in the list below. */
export default function Reviews() {
  const short = data.reviews.filter((r) => String(r[3]).length <= 90);
  return (
    <section id="reviews" className="block-red overflow-hidden py-20">
      <div className="wrap">
        <Head a="Kata jujur daripada" b="pelanggan" className="max-w-3xl" />
        <p className="mt-5 text-lg">
          <b>{data.rating}</b> <span aria-hidden="true">★★★★★</span> {t("daripada {total} ulasan Google untuk LG Subscribe Store Kota Bharu.", { total: data.total })}
        </p>
      </div>
      <div className="my-16 -mx-6 -rotate-3 space-y-4">
        <Ribbon items={short.slice(0, Math.ceil(short.length / 2))} />
        <Ribbon items={short.slice(Math.ceil(short.length / 2))} reverse />
      </div>
      <div className="wrap">
        <details>
          <summary className="btn list-none">{t("Baca semua {n} ulasan", { n: data.reviews.length })}</summary>
          <div className="mt-8 gap-5 sm:columns-2 lg:columns-3">
            {data.reviews.map(([name, stars, date, text]) => (
              <figure key={name} className="mb-5 break-inside-avoid rounded-2xl bg-white p-5 text-ink">
                <p className="text-amber-500" role="img" aria-label={t("{n} daripada 5 bintang", { n: Number(stars) })}>{"★".repeat(Number(stars))}</p>
                <blockquote className="mt-2 whitespace-pre-line text-[15px]">{text}</blockquote>
                <figcaption className="mt-3 text-sm font-bold">{name}<span className="block font-normal text-graphite">{month(String(date))}, {t("ulasan Google")}</span></figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-4 text-sm">{t("{n} penilaian lagi hanya memberi bintang tanpa komen. Disalin pada {d}.", { n: data.total - data.reviews.length, d: data.fetched.split("-").reverse().join("/") })}</p>
        </details>
        <a href={data.url} target="_blank" rel="noopener" className="link mt-6 inline-block">{t("Lihat semua ulasan di Google Maps")}</a>
      </div>
    </section>
  );
}
