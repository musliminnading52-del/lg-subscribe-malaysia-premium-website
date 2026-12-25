import type { Metadata, Viewport } from "next";
import { Albert_Sans } from "next/font/google";
import "./globals.css";

const albert = Albert_Sans({ variable: "--font-albert", subsets: ["latin"] });

export const metadata: Metadata = {
  robots: { index: false }, // remove once LG approves publishing the price card figures
  other: { "claude:search": "Design preview of an LG Subscribe sales website in Bahasa Malaysia and English: product catalogue, product page, layered air purifier view, combo price calculator and WhatsApp enquiry links." },
  title: "LG Subscribe Kota Bharu",
  description: "Langgan peralatan rumah LG dengan bayaran bulanan. Kira harga combo dan WhatsApp LG Senior Manager di Lotus Kota Bharu.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ms" className={albert.variable}>
      <body>{children}</body>
    </html>
  );
}
