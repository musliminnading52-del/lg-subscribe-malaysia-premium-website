import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";

// One variable family: normal width for text, wide for the display headlines.
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], style: ["normal", "italic"], axes: ["wdth"] });

export const metadata: Metadata = {
  other: { "claude:search": "Design preview of an LG Subscribe sales website in Bahasa Malaysia and English: product catalogue, product page, layered air purifier view, combo price calculator and WhatsApp enquiry links." },
  title: "LG Subscribe Kota Bharu",
  description: "Langgan peralatan rumah LG dengan bayaran bulanan. Kira harga combo dan WhatsApp LG Senior Manager di Lotus Kota Bharu.",
  // The picture and text shown when the link is pasted into WhatsApp, Facebook and similar.
  metadataBase: new URL(process.env.SITE_URL ?? "https://lg-subscribe-kota-bharu.netlify.app"),
  openGraph: {
    title: "LG Subscribe Kota Bharu",
    description: "Perkakas LG dengan bayaran bulanan. Lawati kami di Lotus Kota Bharu atau WhatsApp Ahmad Hanafi.",
    url: "/",
    siteName: "LG Subscribe Kota Bharu",
    locale: "ms_MY",
    type: "website",
    images: [{ url: "/img/og-kedai.jpg", width: 1200, height: 630, alt: "Kedai LG Subscribe di Lotus Kota Bharu" }],
  },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ms" className={archivo.variable}>
      <body>{children}</body>
    </html>
  );
}
