const flat = (v) => (v && typeof v === "object" ? Object.values(v).join(" ") : (v ?? ""));
const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}.\s]/gu, " ");

function distance(a, b) {
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

/** Matches every word against name, SKU, brand, category and specs, and forgives small typos. `catalog` comes from useCatalog(). */
export function searchProducts(products, query, catalog) {
  const terms = norm(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return products
    .filter((p) => p.status === "published")
    .map((p) => {
      const name = norm(flat(p.name));
      const text = norm(
        [
          flat(p.name),
          ...[p.category, ...(p.extra ?? [])].map((slug) => flat(catalog.category(slug)?.name)),
          catalog.brand(p.brand)?.name,
          p.art.type,
          ...p.variants.flatMap((v) => [v.sku, v.barcode, ...Object.values(v.options)]),
          ...Object.values(p.specs).map(flat),
        ].join(" "),
      );
      const words = text.split(/\s+/);
      let score = 0;
      for (const term of terms) {
        if (name.includes(term)) score += 5;
        else if (text.includes(term)) score += 3;
        else if (
          term.length > 3 &&
          words.some((w) => Math.abs(w.length - term.length) <= 2 && distance(term, w) <= (term.length > 7 ? 2 : 1))
        )
          score += name.split(/\s+/).some((w) => distance(term, w) <= 1) ? 2 : 1;
        else return null;
      }
      return { p, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);
}
