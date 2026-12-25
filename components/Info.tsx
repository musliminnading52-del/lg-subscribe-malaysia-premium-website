import { t } from "@/lib/i18n";
/* eslint-disable @next/next/no-img-element */
// Content follows the sections of lg.com/my/lg-subscribe (benefits, how to subscribe, comparison, FAQ).

const BENEFITS = [
  { img: "img/home-room.jpg", title: "Pelbagai pilihan", text: "LG Subscribe menawarkan 10 barisan produk di Malaysia, yang pertama seumpamanya di pasaran." },
  { img: "img/home-care.jpg", title: "Servis penjagaan tanpa leceh", text: "Pilih self-service, lawatan berkala atau servis gabungan, mengikut produk." },
  { img: "img/home-thinq.jpg", title: "LG ThinQ", text: "Produk yang boleh disambung dan dikawal melalui telefon." },
];

export function Benefits() {
  return (
    <section className="bg-mist py-20">
      <div className="wrap">
        <h2 className="h2">{t("3 kelebihan LG Subscribe")}</h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {BENEFITS.map((b) => (
            <article key={b.title}>
              <img src={b.img} alt="" loading="lazy" className="aspect-[5/3] w-full rounded-md object-cover" />
              <h3 className="mt-4 text-xl font-extrabold">{t(b.title)}</h3>
              <p className="mt-2 text-graphite">{t(b.text)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  ["Order dibuat", "Pilih produk dan plan, kemudian hantar permohonan."],
  ["Semakan kredit", "Permohonan disemak untuk kelulusan."],
  ["Panggilan pemasangan", "Order disahkan dan pemasangan diatur."],
  ["Penghantaran", "Juruteknik ditugaskan untuk order anda."],
  ["Pemasangan selesai", "Produk sedia digunakan."],
];

const COMPARE = [
  ["Kos permulaan", "Tiada bayaran pendahuluan semasa memohon, bayar bulanan", "Bayaran besar di awal"],
  ["Warranty", "5 atau 7 tahun sepanjang tempoh langganan", "1 hingga 2 tahun"],
  ["Servis dan pembaikan", "Termasuk, bersama penggantian consumable", "Tanggungan sendiri"],
];

export function HowItWorks() {
  return (
    <>
      <section id="how" className="wrap py-20">
        <h2 className="h2">{t("Cara melanggan")}</h2>
        <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="border-t-2 border-ink pt-4">
              <p className="text-3xl font-extrabold text-red">{i + 1}</p>
              <h3 className="mt-2 font-extrabold">{t(title)}</h3>
              <p className="mt-1 text-sm text-graphite">{t(text)}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="wrap pb-20">
        <h2 className="h2">{t("Beli terus atau LG Subscribe?")}</h2>
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-[15px]">
            <thead><tr className="border-b-2 border-ink"><td /><th className="p-3 text-red">LG Subscribe</th><th className="p-3">{t("Beli terus")}</th></tr></thead>
            <tbody>
              {COMPARE.map(([what, subscribe, buy]) => (
                <tr key={what} className="border-b border-line align-top"><th className="py-3 pr-3">{t(what)}</th><td className="p-3 font-semibold">{t(subscribe)}</td><td className="p-3 text-graphite">{t(buy)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

const FAQ = [
  ["Apa itu LG Subscribe?", "Perkhidmatan langganan perkakas rumah LG dengan bayaran bulanan."],
  ["Berapa lama tempoh kontrak?", "5 tahun, dan sehingga 7 tahun untuk produk terpilih."],
  ["Siapa layak memohon?", "Individu atau syarikat yang memenuhi kriteria kredit."],
  ["Ada bayaran semasa memohon?", "Tiada bayaran pendahuluan diperlukan semasa memohon."],
  ["Bagaimana bayaran bulanan dibuat?", "Melalui autodebit kad debit atau kredit."],
  ["Boleh tamatkan kontrak awal?", "Boleh, tertakluk kepada caj penamatan."],
  ["Apa yang termasuk?", "Servis penjagaan atau self-service, dan warranty standard untuk produk yang dilanggan."],
  ["Boleh langgan lebih daripada satu produk?", "Boleh, bergantung pada kelayakan."],
  ["Produk jadi milik saya selepas kontrak tamat?", "Ya. Produk kekal dengan anda tanpa yuran langganan selepas tempoh kontrak."],
];

export function Faq() {
  return (
    <section id="faq" className="wrap max-w-3xl py-20">
      <h2 className="h2">{t("Soalan lazim")}</h2>
      <div className="mt-8">
        {FAQ.map(([q, a]) => (
          <details key={q} className="border-b border-line">
            <summary className="cursor-pointer py-4 text-lg font-bold">{t(q)}</summary>
            <p className="pb-4 text-graphite">{t(a)}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
