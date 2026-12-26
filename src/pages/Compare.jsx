import { Link } from "@/components/site/Go";
import { PageHead } from "@/components/site/PageHead";
import { ProductArt, tileOf } from "@/components/site/ProductArt";
import { Price, ProductGrid, useShopActions } from "@/components/site/ProductCard";
import { Button } from "@/components/ui/button";
import { useSeo, useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useStore } from "@/store";
import { useCatalog } from "@/store/catalog";

export default function Compare() {
  const { t, pick } = useT();
  const { compare, products, toggleCompare, clearCompare } = useStore();
  const { addToCart } = useShopActions();
  const catalog = useCatalog();
  const items = compare.map((id) => products.find((p) => p.id === id && p.status === "published")).filter(Boolean);
  useSeo(t("Compare products", "পণ্যের তুলনা"), undefined, { noindex: true });
  const cell = "border-b px-4 py-3 align-top";
  const text = (v) => (typeof v === "object" ? v?.en : v);
  return (
    <>
      <PageHead
        title={t("Compare products", "পণ্যের তুলনা")}
        intro={t("Rows that differ are highlighted.", "যেসব তথ্যে পার্থক্য আছে সেগুলো হাইলাইট করা।")}
      />
      <div className="wrap pt-5 lg:pt-8">
        {items.length === 0 ? (
          <div className="py-12 text-center">
            <p className="mb-6 text-2xl">{t("Choose products to compare", "তুলনার জন্য পণ্য বেছে নিন")}</p>
            <Button
              size="lg"
              onClick={() => {
                clearCompare();
                ["p1", "p2", "p3"].forEach(toggleCompare);
              }}
            >
              {t("Compare the three MyPower batteries", "তিনটি মাই পাওয়ার ব্যাটারি তুলনা করুন")}
            </Button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-xl bg-card p-2 sm:p-4">
              <table className={cn("border-collapse text-left", items.length > 2 && "w-full")}>
                <thead>
                  <tr>
                    <td className={cn(cell, "w-44 min-w-32")} />
                    {items.map((p) => (
                      <th key={p.id} scope="col" className={cn(cell, "min-w-52 font-normal", items.length < 3 && "w-96")}>
                        <Link to={`/product/${p.slug}`}>
                          <span style={tileOf(p.art)} className="tile aspect-[3/2] rounded-lg">
                            <ProductArt art={p.art} />
                          </span>
                          <span className="mt-3 block text-lg leading-snug">{pick(p.name)}</span>
                        </Link>
                        <Price variant={p.variants[0]} className="my-2" />
                        <div className="flex flex-wrap items-center gap-3">
                          <Button size="sm" disabled={!p.variants[0].stock} onClick={() => addToCart(p, p.variants[0])}>
                            {t("Add to cart", "কার্টে যোগ করুন")}
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => toggleCompare(p.id)}>
                            {t("Remove", "বাদ দিন")}
                          </Button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row" className={cell}>
                      {t("Brand", "ব্র্যান্ড")}
                    </th>
                    {items.map((p) => (
                      <td key={p.id} className={cell}>
                        {catalog.brand(p.brand)?.name}
                      </td>
                    ))}
                  </tr>
                  {catalog.specs(items[0].category).filter((d) => items.some((p) => p.specs[d.key])).map((d) => {
                    const differs = new Set(items.map((p) => text(p.specs[d.key]))).size > 1;
                    return (
                      <tr key={d.key} className={differs ? "bg-marigold/20" : ""}>
                        <th scope="row" className={cn(cell, "font-normal text-muted-foreground")}>
                          {pick(d.label)}
                        </th>
                        {items.map((p) => (
                          <td key={p.id} className={cell}>
                            {pick(p.specs[d.key]) ?? "–"}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                  <tr>
                    <th scope="row" className={cn(cell, "font-normal text-muted-foreground")}>
                      {t("Warranty", "ওয়ারেন্টি")}
                    </th>
                    {items.map((p) => (
                      <td key={p.id} className={cell}>
                        {pick(p.warranty)}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
            <Button variant="outline" className="mt-6" onClick={clearCompare}>
              {t("Clear all", "সব মুছুন")}
            </Button>
          </>
        )}
      </div>
    </>
  );
}

export function Wishlist() {
  const { t } = useT();
  const { wishlist, products } = useStore();
  const items = products.filter((p) => wishlist.includes(p.id) && p.status === "published");
  useSeo(t("Wishlist", "উইশলিস্ট"), undefined, { noindex: true });
  return (
    <>
      <PageHead title={t("Wishlist", "উইশলিস্ট")} intro={items.length ? undefined : t("Tap the heart on any product to keep it here.", "যেকোনো পণ্যের হার্টে চাপ দিলে সেটি এখানে থাকবে।")} />
      <div className="wrap pt-5 lg:pt-8">
        {items.length ? (
          <ProductGrid products={items} />
        ) : (
          <Button asChild size="lg">
            <Link to="/shop">{t("Shop all", "সব পণ্য")}</Link>
          </Button>
        )}
      </div>
    </>
  );
}
