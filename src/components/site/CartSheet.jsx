import { Icon } from "@/components/ui/icon";
import { ShoppingBagIcon, MinusIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { Link } from "./Go";
import { Button } from "@/components/ui/button";
import { Dialog, SheetContent } from "@/components/ui/dialog";
import { swatches } from "@/data/catalogue";
import { useT } from "@/lib/i18n";
import { cn, taka } from "@/lib/utils";
import { useCart, useStore } from "@/store";
import { ProductArt, tileOf } from "./ProductArt";

export function QtyStepper({ value, max, onChange, className }) {
  const { t } = useT();
  const b = "grid size-10 place-items-center transition-colors hover:bg-muted disabled:opacity-35";
  return (
    <div className={cn("inline-flex items-center overflow-hidden rounded-full border border-input", className)}>
      <button
        type="button"
        className={b}
        aria-label={t("Decrease quantity", "পরিমাণ কমান")}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <Icon icon={MinusIcon} className="text-xs" />
      </button>
      <span className="min-w-8 text-center font-medium tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className={b}
        aria-label={t("Increase quantity", "পরিমাণ বাড়ান")}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Icon icon={PlusIcon} className="text-xs" />
      </button>
    </div>
  );
}

export function useOptionText() {
  const { t } = useT();
  return (o = {}) => [o.color && t(o.color, swatches[o.color]?.bn ?? o.color), o.storage].filter(Boolean).join(", ");
}

export function CartLine({ line }) {
  const { t, pick } = useT();
  const options = useOptionText();
  const { setQty, removeFromCart } = useStore();
  const { product, variant, qty, price } = line;
  return (
    <li className="flex gap-4 border-b py-4 last:border-0">
      <Link to={`/product/${product.slug}`} style={tileOf(product.art)} className="tile size-24 shrink-0 rounded-lg sm:size-28">
        <ProductArt art={product.art} alt={pick(product.name)} />
      </Link>
      <div className="min-w-0 grow">
        <Link to={`/product/${product.slug}`} className="leading-snug transition-colors hover:text-brand">
          {pick(product.name)}
        </Link>
        <p className="text-sm text-muted-foreground">{options(variant.options) || variant.sku}</p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <QtyStepper value={qty} max={variant.stock} onChange={(q) => setQty(variant.id, q)} />
            <Button variant="ghost" size="icon" aria-label={t("Remove", "বাদ দিন")} onClick={() => removeFromCart(variant.id)}>
              <Icon icon={Trash2Icon} className="text-muted-foreground" />
            </Button>
          </div>
          <span className="font-medium tabular-nums">{taka(price * qty)}</span>
        </div>
      </div>
    </li>
  );
}

export function EmptyCart() {
  const { t } = useT();
  return (
    <div className="grid justify-items-center gap-3 px-6 py-14 text-center">
      <Icon icon={ShoppingBagIcon} className="text-4xl text-muted-foreground" />
      <p className="text-xl font-medium">{t("Your cart is empty", "আপনার কার্ট খালি")}</p>
      <p className="text-muted-foreground">
        {t("Pick a battery or browse the full range.", "একটি ব্যাটারি বেছে নিন অথবা সব পণ্য দেখুন।")}
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <Button asChild variant="default">
          <Link to="/category/lithium-batteries">{t("Shop batteries", "ব্যাটারি দেখুন")}</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/shop">{t("Shop all", "সব পণ্য")}</Link>
        </Button>
      </div>
    </div>
  );
}

export function CartSheet({ open, onOpenChange }) {
  const { t } = useT();
  const cart = useCart();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <SheetContent title={t(`Cart (${cart.count})`, `কার্ট (${cart.count})`)}>
        {cart.lines.length === 0 ? (
          <EmptyCart />
        ) : (
          <>
            <ul className="grow overflow-y-auto px-6">
              {cart.lines.map((l) => (
                <CartLine key={l.vid} line={l} />
              ))}
            </ul>
            <div className="bg-muted p-6">
              <p className="mb-4 flex justify-between text-lg">
                <span>{t("Subtotal", "মোট")}</span>
                <strong className="num text-2xl">{taka(cart.subtotal)}</strong>
              </p>
              <div className="grid grid-cols-2 gap-3">
                <Button asChild variant="outline">
                  <Link to="/cart">{t("View cart", "কার্ট দেখুন")}</Link>
                </Button>
                <Button asChild variant="accent">
                  <Link to="/checkout">{t("Checkout", "চেকআউট")}</Link>
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Dialog>
  );
}
