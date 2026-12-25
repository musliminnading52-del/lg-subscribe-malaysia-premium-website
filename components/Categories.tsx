import { products } from "@/lib/catalog";

// LG's own category icons. `route` is set only where at least one priced product exists.
export const ICONS: { id: string; label: string; route?: string }[] = [
  ["all", "All"], ["water", "Water Purifiers"], ["air-purifiers", "Air Purifiers"], ["air-conditioners", "Air Conditioners"],
  ["washers", "Washer & Dryers"], ["refrigerators", "Refrigerators"], ["tv", "TVs"], ["soundbars", "Soundbars"],
  ["dehumidifiers", "Dehumidifiers"], ["dishwashers", "Dishwashers"], ["styler", "Styler"], ["vacuum", "Vacuum Cleaners"], ["microwave", "Microwave Ovens"],
].map(([id, label]) => ({
  id, label,
  route: id === "all" ? "products" : products.some((p) => p.kind === id || p.category === id) ? id : undefined,
}));
