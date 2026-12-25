import data from "@/data/reviews.json";

const month = (d: string) => new Date(`${d}-15`).toLocaleDateString("ms-MY", { month: "long", year: "numeric" });

/** Every Google review that has text, word for word, newest first. */
export default function Reviews() {
  return (
    <section id="reviews" className="glass-bg py-20">
      <div className="wrap">
        <h2 className="h2">Apa kata pelanggan</h2>
        <p className="mt-3 text-lg">
          <b>{data.rating}</b> <span className="text-amber-500" aria-hidden="true">★★★★★</span> daripada <b>{data.total} ulasan Google</b> untuk LG Subscribe Store Kota Bharu.
        </p>
        <div className="mt-10 gap-5 sm:columns-2 lg:columns-3">
          {data.reviews.map(([name, stars, date, text]) => (
            <figure key={name} className="glass mb-5 break-inside-avoid p-5">
              <p className="text-amber-500" role="img" aria-label={`${stars} daripada 5 bintang`}>{"★".repeat(Number(stars))}</p>
              <blockquote className="mt-2 whitespace-pre-line text-[15px]">{text}</blockquote>
              <figcaption className="mt-3 text-sm font-bold">{name}<span className="block font-normal text-graphite">{month(String(date))}, ulasan Google</span></figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-4 text-sm text-graphite">{data.total - data.reviews.length} penilaian lagi hanya memberi bintang tanpa komen. Disalin pada {data.fetched.split("-").reverse().join("/")}.</p>
        <a href={data.url} target="_blank" rel="noopener" className="link mt-3 inline-block">Lihat semua ulasan di Google Maps</a>
      </div>
    </section>
  );
}
