import { t } from "@/lib/i18n";
/* eslint-disable @next/next/no-img-element */
/** Product photo, or an honest placeholder when LG publishes none. Never a stand-in picture. */
export default function Photo({ src, alt, className }: { src?: string; alt: string; className: string }) {
  return src ? (
    <img src={src} alt={alt} loading="lazy" className={className} />
  ) : (
    <span className={`grid place-items-center text-center text-xs text-graphite ${className}`}>{t("Gambar rasmi belum ada")}</span>
  );
}
