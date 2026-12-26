import { Icon } from "@/components/ui/icon";
import { SlidersHorizontalIcon, XIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Link } from "@/components/site/Go";
import NotFound from "./NotFound";
import { Crumbs, PageHead } from "@/components/site/PageHead";
import { ProductGrid } from "@/components/site/ProductCard";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Checkbox, Slider, Switch } from "@/components/ui/controls";
import { Dialog, SheetContent } from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { useSeo, useT } from "@/lib/i18n";
import { searchProducts } from "@/lib/search";
import { cn, taka, track } from "@/lib/utils";
import { useStore } from "@/store";
import { categoryCut, useCatalog } from "@/store/catalog";

const priceOf = (p) => Math.min(...p.variants.map((v) => v.sale ?? v.price));
const text = (v) => (v && typeof v === "object" ? v.en : v);
const PER_PAGE = 12;

/**
 * Lists products: all of them, one category, one brand, the offers or a search.
 * Every filter lives in the URL, so back, refresh and sharing keep it.
 */
export default function Shop({ offers = false, brandPage = false }) {
  const route = useParams();
  const slug = brandPage ? undefined : route.slug;
  const catalog = useCatalog();
  const brand = brandPage ? catalog.brands.find((b) => b.slug === route.slug) : null;
  const { t, pick } = useT();
  const [params, setParams] = useSearchParams();
  const [drawer, setDrawer] = useState(false);
  const [shown, setShown] = useState(PER_PAGE);
  const [drag, setDrag] = useState(null);
  const products = useStore((s) => s.products);
  const searched = useStore((s) => s.searched);
  const found = catalog.category(slug);
  const category = catalog.shown(found) ? found : undefined;
  const q = params.get("q") ?? "";

  const base = useMemo(() => {
    let list = q ? searchProducts(products, q, catalog) : products.filter((p) => p.status === "published");
    if (slug) list = list.filter((p) => catalog.inside(p, slug));
    if (brand) list = list.filter((p) => p.brand === brand.slug);
    if (offers) list = list.filter((p) => p.variants.some((v) => v.sale != null));
    return list;
  }, [products, q, slug, offers, catalog, brand]);

  const title = q
    ? t(`Results for “${q}”`, `“${q}” এর ফলাফল`)
    : offers
      ? t("Offers", "অফার")
      : category
        ? pick(category.name)
        : brand
          ? brand.name
          : t("All products", "সব পণ্য");
  const intro = category ? pick(category.intro) : brand ? pick(brand.intro) : "";
  useSeo(title, intro || undefined, { noindex: !!q });
  useEffect(() => {
    if (q) {
      searched(q);
      track("search", { search_term: q });
    } else track("view_item_list", { item_list_name: route.slug ?? (offers ? "offers" : "all") });
  }, [q, route.slug, offers]); // eslint-disable-line react-hooks/exhaustive-deps
  if ((slug && !category) || (brandPage && !brand)) return <NotFound />;

  const list = (k) => params.get(k)?.split("|").filter(Boolean) ?? [];
  const patch = (changes) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) v ? next.set(k, v) : next.delete(k);
    setParams(next, { replace: true, preventScrollReset: true });
    setShown(PER_PAGE);
  };
  const toggle = (k, v) => {
    const cur = list(k);
    patch({ [k]: (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]).join("|") });
  };

  const prices = base.map(priceOf);
  const ceil = Math.max(1000, Math.ceil(Math.max(0, ...prices) / 1000) * 1000);
  const min = +(params.get("min") ?? 0),
    max = Math.min(ceil, +(params.get("max") ?? ceil));
  const inStock = params.get("stock") === "1";

  const groups = [
    !slug && {
      key: "category",
      label: t("Category", "ক্যাটাগরি"),
      of: (p) => p.category,
      options: catalog.top.map((c) => [c.slug, pick(c.name)]),
    },
    !brand && { key: "brand", label: t("Brand", "ব্র্যান্ড"), of: (p) => p.brand, options: catalog.brands.map((b) => [b.slug, b.name]) },
    ...(slug ? catalog.specs(slug) : [])
      .filter((d) => d.filter)
      .map((d) => ({
        key: d.key,
        label: pick(d.label),
        of: (p) => text(p.specs[d.key]),
        options: [...new Map(base.filter((p) => p.specs[d.key]).map((p) => [text(p.specs[d.key]), pick(p.specs[d.key])]))],
      })),
    slug === "mobile-phones" && {
      key: "storage",
      label: t("RAM / storage", "র‍্যাম / স্টোরেজ"),
      of: (p) => p.variants.map((v) => v.options.storage),
      options: [...new Set(base.flatMap((p) => p.variants.map((v) => v.options.storage)))].map((s) => [s, s]),
    },
  ]
    .filter(Boolean)
    .map((g) => ({
      ...g,
      options: g.options
        .map(([v, l]) => ({ v, l, n: base.filter((p) => [g.of(p)].flat().includes(v)).length }))
        .filter((o) => o.n || list(g.key).includes(o.v)),
    }))
    .filter((g) => g.options.length);

  const results = base.filter(
    (p) =>
      groups.every((g) => {
        const sel = list(g.key);
        return !sel.length || [g.of(p)].flat().some((v) => sel.includes(v));
      }) &&
      priceOf(p) >= min &&
      priceOf(p) <= max &&
      (!inStock || p.variants.some((v) => v.stock > 0)),
  );
  const sort = params.get("sort") ?? "featured";
  if (sort === "low") results.sort((a, b) => priceOf(a) - priceOf(b));
  if (sort === "high") results.sort((a, b) => priceOf(b) - priceOf(a));
  if (sort === "name") results.sort((a, b) => pick(a.name).localeCompare(pick(b.name)));

  const chips = [
    ...groups.flatMap((g) =>
      list(g.key).map((v) => ({ id: g.key + v, label: g.options.find((o) => o.v === v)?.l ?? v, off: () => toggle(g.key, v) })),
    ),
    ...(min > 0 || max < ceil
      ? [{ id: "price", label: `${taka(min)} – ${taka(max)}`, off: () => patch({ min: "", max: "" }) }]
      : []),
    ...(inStock ? [{ id: "stock", label: t("In stock", "স্টকে আছে"), off: () => patch({ stock: "" }) }] : []),
  ];
  const clear = () => {
    setParams(q ? { q } : {}, { replace: true, preventScrollReset: true });
  };
  const range = drag ?? [min, max];

  const filters = (
    <>
      <Accordion type="multiple" defaultValue={[...groups.map((g) => g.key), "price"]}>
        {groups.map((g) => (
          <AccordionItem key={g.key} value={g.key} title={g.label}>
            <div role="group" aria-label={g.label} className="-mt-1 text-foreground">
              {g.options.map((o) => (
                <label key={o.v} className="flex cursor-pointer items-center gap-3 py-1.5">
                  <Checkbox checked={list(g.key).includes(o.v)} onCheckedChange={() => toggle(g.key, o.v)} />
                  <span className="grow">{o.l}</span>
                  <span className="tabular-nums text-muted-foreground">{o.n}</span>
                </label>
              ))}
            </div>
          </AccordionItem>
        ))}
        <AccordionItem value="price" title={t("Price", "দাম")}>
          <div className="px-2.5">
            <Slider
              value={range}
              min={0}
              max={ceil}
              step={ceil > 50000 ? 1000 : 100}
              labels={[t("Lowest price", "সর্বনিম্ন দাম"), t("Highest price", "সর্বোচ্চ দাম")]}
              onValueChange={setDrag}
              onValueCommit={([a, b]) => {
                setDrag(null);
                patch({ min: a > 0 ? String(a) : "", max: b < ceil ? String(b) : "" });
              }}
            />
          </div>
          <p className="mt-1 flex justify-between text-sm tabular-nums">
            <span>{taka(range[0])}</span>
            <span>{taka(range[1])}</span>
          </p>
        </AccordionItem>
      </Accordion>
      <label className="flex cursor-pointer items-center justify-between gap-3 py-5 font-medium">
        {t("In stock only", "শুধু স্টকে থাকা পণ্য")}
        <Switch checked={inStock} onCheckedChange={(c) => patch({ stock: c ? "1" : "" })} />
      </label>
    </>
  );
  const browse = !q && !offers && !brand;
  const parent = catalog.category(category?.parent) ?? category;
  const family = parent ? catalog.children(parent.slug) : [];

  return (
    <>
      <PageHead
        title={title}
        intro={
          category || brand
            ? intro
            : offers
              ? t("Everything with a reduced price right now.", "এখন যেসব পণ্যে ছাড় চলছে।")
              : q
                ? null
                : t("Batteries, phones, audio and accessories in one place.", "ব্যাটারি, ফোন, অডিও ও এক্সেসরিজ এক জায়গায়।")
        }
        crumbs={
          <Crumbs
            items={[
              slug && [t("Shop", "শপ"), "/shop"],
              category?.parent && [pick(parent.name), `/category/${parent.slug}`],
              brand && [t("Brands", "ব্র্যান্ড"), "/brands"],
              [title],
            ]}
          />
        }
        art={category ? categoryCut(category) : brand ? base[0]?.art : offers ? { type: "headphones", img: "headphones" } : undefined}
      >
        {family.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {[parent, ...family].map((c) => (
              <li key={c.slug}>
                <Link
                  to={`/category/${c.slug}`}
                  aria-current={c.slug === slug ? "page" : undefined}
                  className={cn(
                    "block rounded-full border px-5 py-2 transition-colors duration-300",
                    c.slug === slug ? "border-ink bg-ink text-white" : "border-ink/30 hover:border-ink",
                  )}
                >
                  {c === parent ? t("All", "সব") : pick(c.name)}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </PageHead>

      {browse && (
        <nav aria-label={t("Categories", "ক্যাটাগরি")} className="pt-3 lg:hidden">
          <ul className="wrap flex gap-2 overflow-x-auto [scrollbar-width:none]">
            {[{ slug: undefined, name: { en: "All products", bn: "সব পণ্য" } }, ...catalog.top].map((c) => {
              const active = c.slug === parent?.slug;
              return (
                <li key={c.name.en} className="shrink-0">
                  <Link
                    to={c.slug ? `/category/${c.slug}` : "/shop"}
                    aria-current={active ? "page" : undefined}
                    className={cn("flex h-11 items-center rounded-full px-5 transition-colors duration-300", active ? "bg-ink text-white" : "bg-card hover:bg-secondary")}
                  >
                    {pick(c.name)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      <div className="wrap grid gap-x-5 pt-4 lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:pt-6">
        <aside
          data-lenis-prevent
          className="hidden self-start rounded-xl bg-card px-5 lg:sticky lg:top-23 lg:block lg:max-h-[calc(100dvh-6.5rem)] lg:overflow-y-auto lg:[scrollbar-width:none]"
          aria-label={t("Filters", "ফিল্টার")}
        >
          {filters}
        </aside>
        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-2">
            <p className="mr-auto whitespace-nowrap text-muted-foreground" role="status">
              {t(results.length === 1 ? "1 product" : `${results.length} products`, `${results.length}টি পণ্য`)}
            </p>
            <Button variant="outline" className="px-4 lg:hidden" onClick={() => setDrawer(true)}>
              <Icon icon={SlidersHorizontalIcon} />
              {t("Filter", "ফিল্টার")}
              {chips.length > 0 && ` (${chips.length})`}
            </Button>
            <Select
              className="h-11 w-auto min-w-0 rounded-full sm:min-w-48"
              aria-label={t("Sort by", "সাজান")}
              value={sort}
              onValueChange={(v) => patch({ sort: v === "featured" ? "" : v })}
              options={[
                ["featured", t("Recommended", "আমাদের পছন্দ")],
                ["low", t("Price: low to high", "দাম: কম থেকে বেশি")],
                ["high", t("Price: high to low", "দাম: বেশি থেকে কম")],
                ["name", t("Name", "নাম")],
              ].map(([value, label]) => ({ value, label }))}
            />
          </div>
          {chips.length > 0 && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {chips.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={c.off}
                  aria-label={t(`Remove filter ${c.label}`, `${c.label} ফিল্টার বাদ দিন`)}
                  className="flex items-center gap-2 rounded-full bg-ink px-4 py-1.5 text-[0.95rem] text-white transition-colors hover:bg-[#2b3f38]"
                >
                  {c.label}
                  <Icon icon={XIcon} className="text-xs" />
                </button>
              ))}
              <Button variant="link" onClick={clear} className="ml-2">
                {t("Clear all", "সব মুছুন")}
              </Button>
            </div>
          )}
          {results.length ? (
            <ProductGrid products={results.slice(0, shown)} className="lg:grid-cols-3 xl:grid-cols-4" />
          ) : (
            <div className="rounded-xl bg-card px-6 py-20 text-center">
              <p className="text-2xl">{t("Nothing matches", "মিলে এমন পণ্য নেই")}</p>
              <p className="mx-auto mb-6 mt-2 max-w-[46ch] text-muted-foreground">
                {q
                  ? t(
                      "Check the spelling, or search by voltage, brand or type.",
                      "বানান দেখুন, অথবা ভোল্টেজ, ব্র্যান্ড বা ধরন লিখে খুঁজুন।",
                    )
                  : t("Remove a filter or widen the price range.", "কোনো ফিল্টার বাদ দিন বা দামের সীমা বাড়ান।")}
              </p>
              <Button onClick={() => setParams({})}>{t("Show all products", "সব পণ্য দেখান")}</Button>
            </div>
          )}
          {results.length > PER_PAGE && (
            <div className="mt-12 grid justify-items-center gap-4">
              <p className="text-sm tabular-nums text-muted-foreground">
                {t(
                  `Showing ${Math.min(shown, results.length)} of ${results.length}`,
                  `${results.length}টির মধ্যে ${Math.min(shown, results.length)}টি দেখানো হচ্ছে`,
                )}
              </p>
              <span className="h-px w-48 bg-border" aria-hidden="true">
                <span
                  className="block h-px bg-foreground transition-[width] duration-500"
                  style={{ width: `${(Math.min(shown, results.length) / results.length) * 100}%` }}
                />
              </span>
              {results.length > shown && (
                <Button variant="outline" size="lg" onClick={() => setShown((n) => n + PER_PAGE)}>
                  {t("Show more", "আরও দেখুন")}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
      <Dialog open={drawer} onOpenChange={setDrawer}>
        <SheetContent side="left" title={t("Filters", "ফিল্টার")} className="w-full">
          <div className="grow overflow-y-auto px-6">{filters}</div>
          <div className="border-t p-4">
            <Button size="lg" className="w-full" onClick={() => setDrawer(false)}>
              {t(`Show ${results.length} products`, `${results.length}টি পণ্য দেখুন`)}
            </Button>
          </div>
        </SheetContent>
      </Dialog>
    </>
  );
}
