import { Icon } from "@/components/ui/icon";
import { SearchIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "./Go";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useT } from "@/lib/i18n";
import { searchProducts } from "@/lib/search";
import { useStore } from "@/store";
import { useCatalog } from "@/store/catalog";
import { Price } from "./ProductCard";
import { ProductArt, tileOf } from "./ProductArt";

export function SearchDialog({ open, onOpenChange, onGo }) {
  const { t, pick } = useT();
  const { products, searches, searched } = useStore();
  const catalog = useCatalog();
  const [q, setQ] = useState("");
  useEffect(() => {
    if (!open) setQ("");
  }, [open]);
  const results = q.trim() ? searchProducts(products, q, catalog).slice(0, 5) : [];
  const chip = "rounded-full border border-input px-4 py-2 text-[0.95rem] transition-colors hover:border-ink hover:bg-ink hover:text-white";
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t("Search products", "পণ্য খুঁজুন")} className="top-4 max-w-3xl translate-y-0 sm:top-18">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) {
              onGo(`/shop?q=${encodeURIComponent(q.trim())}`);
              onOpenChange(false);
            }
          }}
          className="relative"
        >
          <Icon icon={SearchIcon} className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            autoFocus
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label={t("Search products", "পণ্য খুঁজুন")}
            placeholder={t("64V battery, earbuds, charger…", "64V ব্যাটারি, ইয়ারবাড, চার্জার…")}
            className="h-16 w-full rounded-full border border-input bg-background pl-13 pr-5 text-xl"
          />
        </form>
        {!q.trim() ? (
          <div className="grid gap-4">
            {searches.length > 0 && (
              <div>
                <p className="mb-2 flex justify-between text-sm text-muted-foreground">
                  {t("Recent searches", "সাম্প্রতিক খোঁজ")}
                  <button type="button" className="hover:text-foreground" onClick={() => searched("")}>
                    {t("Clear", "মুছুন")}
                  </button>
                </p>
                <div className="flex flex-wrap gap-2">
                  {searches.map((s) => (
                    <button key={s} type="button" className={chip} onClick={() => setQ(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
            {["64V", "51.2V", "earbuds", "5G"].map((s) => (
              <button key={s} type="button" className={chip} onClick={() => setQ(s)}>
                {s}
              </button>
            ))}
            {catalog.top.map((c) => (
              <Link key={c.slug} to={`/category/${c.slug}`} className={chip}>
                {pick(c.name)}
              </Link>
            ))}
            </div>
          </div>
        ) : results.length ? (
          <ul>
            {results.map((p) => (
              <li key={p.id}>
                <Link to={`/product/${p.slug}`} onClick={() => searched(q.trim())} className="flex items-center gap-4 rounded-lg p-2 transition-colors hover:bg-muted">
                  <span style={tileOf(p.art)} className="tile size-18 shrink-0 rounded-lg">
                    <ProductArt art={p.art} sizes="5rem" />
                  </span>
                  <span className="min-w-0">
                    <span className="block leading-snug">{pick(p.name)}</span>
                    <Price variant={p.variants[0]} size="text-base" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-4 text-muted-foreground">
            {t("No match. Try a voltage, a brand or a product type.", "কিছু পাওয়া যায়নি। ভোল্টেজ, ব্র্যান্ড বা পণ্যের ধরন লিখে দেখুন।")}
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
