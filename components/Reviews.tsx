import { getLang, t } from "@/lib/i18n";
import data from "@/data/reviews.json";

const month = (d: string) => new Date(`${d}-15`).toLocaleDateString(`${getLang()}-MY`, { month: "long", year: "numeric" });

/** Every Google review that has text, word for word, newest first. */
export default function Reviews() {
  return (
    <section id="reviews" className="glass-bg py-20">
      <div className="wrap">
        <h2 className="h2">{t("Apa kata pelanggan")}</h2>
        <p className="mt-3 text-lg">
          <b>{data.rating}</b> <span className="text-amber-500" aria-hidden="true">★★★★★</span> {t("daripada {total} ulasan Google untuk LG Subscribe Store Kota Bharu.", { total: data.total })}
        </p>
        <div className="mt-10 gap-5 sm:columns-2 lg:columns-3">
          {data.reviews.map(([name, stars, date, text]) => (
            <figure key={name} className="glass mb-5 break-inside-avoid p-5">
              <p className="text-amber-500" role="img" aria-label={t("{n} daripada 5 bintang", { n: Number(stars) })}>{"★".repeat(Number(stars))}</p>
              <blockquote className="mt-2 whitespace-pre-line text-[15px]">{text}</blockquote>
              <figcaption className="mt-3 text-sm font-bold">{name}<span className="block font-normal text-graphite">{month(String(date))}, {t("ulasan Google")}</span></figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-4 text-sm text-graphite">{t("{n} penilaian lagi hanya memberi bintang tanpa komen. Disalin pada {d}.", { n: data.total - data.reviews.length, d: data.fetched.split("-").reverse().join("/") })}</p>
        <a href={data.url} target="_blank" rel="noopener" className="link mt-3 inline-block">{t("Lihat semua ulasan di Google Maps")}</a>
      </div>
    </section>
  );
}
