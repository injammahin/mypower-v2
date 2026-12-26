import { useMemo } from "react";
import { categoryArt } from "@/data/photos";
import { useStore } from "@/store";

const byOrder = (a, b) => a.order - b.order;

/** Lookups over the categories and brands of the shop. Categories nest one level deep. */
export function makeCatalog(categories, brands) {
  const all = [...categories].sort(byOrder);
  const allBrands = [...brands].sort(byOrder);
  const category = (slug) => all.find((c) => c.slug === slug);
  const shown = (c) => !!c?.active && (!c.parent || !!category(c.parent)?.active);
  return {
    all,
    /** Every category with its children right after it. */
    tree: all.filter((c) => !c.parent).flatMap((c) => [c, ...all.filter((x) => x.parent === c.slug)]),
    allBrands,
    category,
    shown,
    /** Top-level categories that are switched on. Every menu is built from this. */
    top: all.filter((c) => !c.parent && c.active),
    children: (slug) => all.filter((c) => c.parent === slug && shown(c)),
    brands: allBrands.filter((b) => b.active),
    brand: (slug) => allBrands.find((b) => b.slug === slug),
    /** The specification fields of a category. A child without its own uses its parent's. */
    specs: (slug) => {
      const c = category(slug);
      return c?.specs?.length ? c.specs : (category(c?.parent)?.specs ?? []);
    },
    inside: (product, slug) => inside(categories, product, slug),
  };
}

/** True when the product's main category, one of its extra categories, or a parent of those is `slug`. */
export const inside = (categories, product, slug) =>
  [product.category, ...(product.extra ?? [])].some((x) => x === slug || categories.find((c) => c.slug === x)?.parent === slug);

export function useCatalog() {
  const categories = useStore((s) => s.categories);
  const brands = useStore((s) => s.brands);
  return useMemo(() => makeCatalog(categories, brands), [categories, brands]);
}

/** The cut-out product that stands for a category, in the shape ProductArt expects. */
export const categoryCut = (c) =>
  c?.image ? { type: "charger", photo: c.image } : (categoryArt[c?.slug]?.art ?? categoryArt[c?.parent]?.art ?? { type: "charger", img: "charger" });


/** A one-word name for tight places such as the header. */
const shortNames = {
  "lithium-batteries": { en: "Batteries", bn: "ব্যাটারি" },
  "mobile-phones": { en: "Phones", bn: "ফোন" },
  audio: { en: "Audio", bn: "অডিও" },
  smartwatches: { en: "Watches", bn: "ঘড়ি" },
  accessories: { en: "Accessories", bn: "এক্সেসরিজ" },
};
export const shortName = (c) => shortNames[c.slug] ?? c.name;
