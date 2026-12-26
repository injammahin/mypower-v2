import { ArrowLeftRightIcon, HeartIcon, ShoppingBagIcon } from "lucide-react";
import { useRef, useState } from "react";
import { useNavigate, useViewTransitionState } from "react-router-dom";
import { toast } from "sonner";
import { Icon } from "@/components/ui/icon";
import { swatches } from "@/data/catalogue";
import { cutouts } from "@/data/photos";
import { useT } from "@/lib/i18n";
import { cn, taka, track } from "@/lib/utils";
import { useStore } from "@/store";
import { useCatalog } from "@/store/catalog";
import { Link } from "./Go";
import { Reveal } from "./Motion";
import { ProductArt, tileOf } from "./ProductArt";

/** Shared cart and compare actions with their messages. `from` is the picture that flies to the cart. */
export function useShopActions() {
  const { t } = useT();
  const navigate = useNavigate();
  const add = useStore((s) => s.addToCart);
  const compare = useStore((s) => s.toggleCompare);
  const max = useStore((s) => s.settings.maxCompare);
  return {
    addToCart: (product, variant, qty = 1, { quiet, from } = {}) => {
      const ok = add(product, variant, qty);
      if (!ok) toast.error(t(`Only ${variant.stock} in stock`, `স্টকে আছে মাত্র ${variant.stock}টি`));
      else if (!quiet) window.dispatchEvent(new CustomEvent("mypower:added", { detail: { src: cutouts[product.art.img]?.thumb, box: from?.getBoundingClientRect() } }));
      return ok;
    },
    toggleCompare: (product) => {
      const r = compare(product.id);
      if (r === "category") toast.error(t("Compare products from one category at a time", "একবারে একই ক্যাটাগরির পণ্য তুলনা করুন"));
      if (r === "full") toast.error(t(`You can compare up to ${max} products`, `সর্বোচ্চ ${max}টি পণ্য তুলনা করা যায়`));
      if (r === "added")
        toast.success(t("Added to compare", "তুলনায় যোগ হয়েছে"), {
          action: { label: t("Compare", "তুলনা দেখুন"), onClick: () => navigate("/compare", { viewTransition: true }) },
        });
    },
  };
}

export const Price = ({ variant, className, size = "text-xl" }) => (
  <span className={cn("flex flex-wrap items-baseline gap-x-2", className)}>
    <span className={cn("num", size)}>{taka(variant.sale ?? variant.price)}</span>
    {variant.sale != null && <s className="tabular-nums text-muted-foreground">{taka(variant.price)}</s>}
  </span>
);

export const offOf = (v) => (v.sale != null ? Math.round((1 - v.sale / v.price) * 100) : 0);
export const OffBadge = ({ off, className }) =>
  off > 0 ? <span className={cn("rounded-full bg-[#c93a15] px-3 py-1 text-sm leading-tight tabular-nums text-white", className)}>−{off}%</span> : null;

/** Two facts that matter most when choosing in this category. */
const facts = {
  "mobile-phones": ["network", "display"],
  audio: ["playtime", "connectivity"],
  smartwatches: ["display", "battery"],
  accessories: ["output", "connector", "compat"],
};

export function ProductCard({ product }) {
  const { t, pick } = useT();
  const { addToCart, toggleCompare } = useShopActions();
  const catalog = useCatalog();
  const wished = useStore((s) => s.wishlist.includes(product.id));
  const compared = useStore((s) => s.compare.includes(product.id));
  const toggleWish = useStore((s) => s.toggleWish);
  const [color, setColor] = useState(product.variants[0].options.color);
  const art = useRef(null);
  const colors = [...new Set(product.variants.map((v) => v.options.color).filter(Boolean))];
  const inColor = product.variants.filter((v) => v.options.color === color);
  const variant = inColor.find((v) => v.stock > 0) ?? inColor[0] ?? product.variants[0];
  const url = `/product/${product.slug}`;
  const moving = useViewTransitionState(url);
  const keys = facts[product.category] ?? catalog.specs(product.category).map((d) => d.key);
  const line = product.pack
    ? [`${(product.pack.wh / 1000).toFixed(1)} kWh`, `${product.pack.kg} kg`]
    : keys
        .map((k) => pick(product.specs[k]))
        .filter(Boolean)
        .slice(0, 2);
  const round = "grid size-10 place-items-center rounded-full transition-[opacity,background-color,scale] duration-300 hover:bg-white/70 active:scale-90";
  const onHover = "[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:focus-visible:opacity-100 [@media(hover:hover)]:group-hover:opacity-100";

  return (
    <article className="group relative flex h-full min-w-0 flex-col rounded-xl bg-card p-2 transition-shadow duration-300 hover:shadow-[0_18px_40px_-22px_rgb(20_33_29/0.45)]">
      <div className="relative">
        <Link
          ref={art}
          to={url}
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => track("select_item", { item_id: product.id })}
          style={{ ...tileOf(product.art), viewTransitionName: moving ? "product-art" : undefined }}
          className="tile aspect-square rounded-lg"
        >
          <ProductArt art={product.art} className={cn("transition-transform duration-500 ease-out group-hover:scale-105", !variant.stock && "opacity-50")} />
        </Link>
        <OffBadge off={offOf(variant)} className="pointer-events-none absolute left-2.5 top-2.5" />
        <div className="absolute right-1 top-1 grid gap-0.5">
          <button type="button" aria-pressed={wished} aria-label={t("Save to wishlist", "উইশলিস্টে রাখুন")} onClick={() => toggleWish(product.id)} className={round}>
            <Icon icon={HeartIcon} className={cn("text-xl transition-[scale] duration-300", wished && "scale-110 fill-[#c93a15] text-[#c93a15]")} />
          </button>
          <button type="button" aria-pressed={compared} aria-label={t("Compare", "তুলনা করুন")} onClick={() => toggleCompare(product)} className={cn(round, compared ? "bg-ink text-white hover:bg-ink" : onHover)}>
            <Icon icon={ArrowLeftRightIcon} className="text-lg" />
          </button>
        </div>
      </div>
      <div className="flex grow flex-col px-1.5 pb-1 pt-3 sm:px-2.5 sm:pb-2">
        <h3 className="text-base font-normal leading-snug tracking-normal [font-stretch:100%] sm:text-[1.0625rem]">
          <Link to={url} className="line-clamp-2 transition-colors hover:text-brand">
            {pick(product.name)}
          </Link>
        </h3>
        <p className="mt-0.5 truncate text-[0.9rem] text-muted-foreground max-sm:hidden">{line.join(", ")}</p>
        {colors.length > 1 && (
          <span className="-ml-1.5 mt-1 flex max-sm:hidden">
            {colors.map((c) => (
              <button key={c} type="button" aria-label={t(c, swatches[c].bn)} aria-pressed={c === color} onClick={() => setColor(c)} className="grid size-7 place-items-center">
                <span className={cn("size-4 rounded-full border border-ink/20", c === color && "ring-1 ring-ink ring-offset-2 ring-offset-card")} style={{ background: swatches[c].hex }} />
              </button>
            ))}
          </span>
        )}
        <p className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-2">
          <span className="num text-xl sm:text-[1.4rem]">{taka(variant.sale ?? variant.price)}</span>
          {variant.sale != null && <s className="text-[0.95rem] tabular-nums text-muted-foreground">{taka(variant.price)}</s>}
        </p>
        <button
          type="button"
          disabled={!variant.stock}
          aria-label={variant.stock ? t(`Add to cart: ${pick(product.name)}`, `কার্টে যোগ করুন: ${pick(product.name)}`) : undefined}
          onClick={() => addToCart(product, variant, 1, { from: art.current })}
          className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-secondary px-2 text-[0.95rem] font-medium transition-[background-color,scale] duration-300 hover:bg-marigold active:scale-[0.97] disabled:pointer-events-none disabled:text-muted-foreground"
        >
          {variant.stock > 0 && <Icon icon={ShoppingBagIcon} className="text-lg max-[380px]:hidden" />}
          {variant.stock > 0 ? t("Add to cart", "কার্টে যোগ করুন") : t("Out of stock", "স্টক শেষ")}
        </button>
      </div>
    </article>
  );
}

export const ProductGrid = ({ products, className, children }) => (
  <div className={cn("grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4", className)}>
    {products.map((p, i) => (
      <Reveal key={p.id} delay={(i % 4) * 0.04} className="min-w-0">
        <ProductCard product={p} />
      </Reveal>
    ))}
    {children}
  </div>
);
