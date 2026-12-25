import dict from "@/data/i18n.json";

export const LANGS = [["ms", "BM"], ["en", "English"], ["zh", "中文"], ["ta", "தமிழ்"]] as const;
export type Lang = (typeof LANGS)[number][0];

// Read while rendering. Site sets it and remounts the page when the visitor switches.
let lang: Lang = "ms";
export const setLang = (next: Lang) => { lang = next; };
export const getLang = () => lang;

/** The text written in the code is the key; data/i18n.json holds [en, zh, ta, ms-if-the-key-is-English]. */
export function t(key: string, values: Record<string, string | number> = {}) {
  const row = (dict as Record<string, string[]>)[key];
  const text = (row && row[{ en: 0, zh: 1, ta: 2, ms: 3 }[lang]]) || key;
  return text.replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ""));
}
