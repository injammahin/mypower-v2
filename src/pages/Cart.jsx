import { Icon } from "@/components/ui/icon";
import { TagIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { Link } from "@/components/site/Go";
import { CartLine, EmptyCart } from "@/components/site/CartSheet";
import { Section, Words } from "@/components/site/Motion";
import { PageHead } from "@/components/site/PageHead";
import { ProductGrid } from "@/components/site/ProductCard";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { useSeo, useT } from "@/lib/i18n";
import { taka } from "@/lib/utils";
import { couponProblem, useCart, useStore } from "@/store";

export function Totals({ cart }) {
  const { t } = useT();
  const Row = ({ label, children, className = "" }) => (
    <div className={`flex justify-between gap-4 ${className}`}>
      <dt>{label}</dt>
      <dd className="text-right font-medium tabular-nums">{children}</dd>
    </div>
  );
  return (
    <dl className="grid gap-2.5">
      <Row label={t("Subtotal", "মোট")}>{taka(cart.subtotal)}</Row>
      {cart.discount > 0 && (
        <Row
          label={t(`Discount${cart.coupon ? ` (${cart.coupon})` : ""}`, `ছাড়${cart.coupon ? ` (${cart.coupon})` : ""}`)}
          className="text-success"
        >
          −{taka(cart.discount)}
        </Row>
      )}
      {cart.vat > 0 && <Row label={t(`VAT (${cart.vatRate}%)`, `ভ্যাট (${cart.vatRate}%)`)}>{taka(cart.vat)}</Row>}
      <Row label={cart.pickup ? t("Pickup", "সংগ্রহ") : t("Delivery", "ডেলিভারি")}>
        {cart.pickup ? (
          t("From the branch", "শাখা থেকে")
        ) : cart.delivery == null ? (
          t("Shown at checkout", "চেকআউটে দেখানো হবে")
        ) : cart.batteryByPhone ? (
          <>
            {cart.delivery > 0 && `${taka(cart.delivery)} + `}
            {t("battery: by phone", "ব্যাটারি: ফোনে জানানো হবে")}
          </>
        ) : (
          taka(cart.delivery)
        )}
      </Row>
      <Row label={t("Total", "সর্বমোট")} className="border-t pt-3 ">
        <span className="num text-3xl">{taka(cart.total)}</span>
      </Row>
      {cart.advance > 0 && (
        <Row label={t("Advance to confirm the order", "অর্ডার নিশ্চিত করতে অগ্রিম")} className="text-sm">
          {taka(cart.advance)}
        </Row>
      )}
      {cart.batteryByPhone && (
        <p className="text-sm text-muted-foreground">
          {t(
            "The battery delivery charge is not in this total. We confirm it with you before dispatch.",
            "ব্যাটারির ডেলিভারি চার্জ এই হিসাবে নেই। পাঠানোর আগে আপনাকে জানিয়ে নিশ্চিত করা হবে।",
          )}
        </p>
      )}
    </dl>
  );
}

export function CouponBox() {
  const { t } = useT();
  const { coupons, coupon, setCoupon, orders, categories } = useStore();
  const cart = useCart();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const apply = (e) => {
    e.preventDefault();
    const c = coupons.find((x) => x.code === code.trim().toUpperCase());
    const problem = couponProblem(c, { lines: cart.lines, orders, categories });
    if (problem)
      return setError(
        {
          inactive: t("This code is not active", "এই কোডটি চালু নেই"),
          early: t("This code starts later", "এই কোডটি এখনও শুরু হয়নি"),
          used: t("This code has been used up", "এই কোডের সব ব্যবহার শেষ"),
          category: t("This code does not cover the products in your cart", "আপনার কার্টের পণ্যে এই কোড চলবে না"),
          min: t(`This code needs an order of ${taka(c?.minOrder)} or more`, `এই কোডের জন্য কমপক্ষে ${taka(c?.minOrder)} এর অর্ডার লাগবে`),
        }[problem],
      );
    setError("");
    setCode("");
    setCoupon(c.code);
  };
  if (coupon && cart.coupon)
    return (
      <p className="flex items-center gap-2 rounded-lg bg-success/12 px-4 py-2 font-medium text-success">
        <Icon icon={TagIcon} />
        {coupon}
        <Button
          variant="ghost"
          size="icon"
          className="ml-auto size-8"
          aria-label={t("Remove coupon", "কুপন বাদ দিন")}
          onClick={() => setCoupon(null)}
        >
          <Icon icon={XIcon} />
        </Button>
      </p>
    );
  return (
    <form onSubmit={apply} className="flex items-start gap-2">
      <Field className="grow" label={t("Coupon code", "কুপন কোড")} error={error}>
        <Input
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setError("");
          }}
          placeholder="WELCOME5"
          className="uppercase"
        />
      </Field>
      <Button type="submit" variant="outline" className="mt-[1.9rem]">
        {t("Apply", "প্রয়োগ")}
      </Button>
    </form>
  );
}

export default function Cart() {
  const { t } = useT();
  const cart = useCart();
  const products = useStore((s) => s.products);
  const extras = products.filter((p) => p.status === "published" && !p.pack && p.category === "accessories" && !cart.lines.some((l) => l.product.id === p.id)).slice(0, 4);
  useSeo(t("Cart", "কার্ট"), undefined, { noindex: true });
  return (
    <>
      <PageHead title={t("Cart", "কার্ট")} />
      {cart.lines.length === 0 ? (
        <EmptyCart />
      ) : (
        <div className="wrap grid items-start gap-3 pt-5 lg:grid-cols-[1fr_26rem] lg:pt-8">
          <ul className="rounded-xl bg-card px-4 py-2 sm:px-8 sm:py-4">
            {cart.lines.map((l) => (
              <CartLine key={l.vid} line={l} />
            ))}
          </ul>
          <aside className="grid gap-5 rounded-xl bg-card p-5 sm:p-8 lg:sticky lg:top-23">
            <h2 className="text-2xl">{t("Order summary", "অর্ডারের হিসাব")}</h2>
            <CouponBox />
            <Totals cart={cart} />
            <Button asChild variant="accent" size="lg">
              <Link to="/checkout">{t("Checkout", "চেকআউট")}</Link>
            </Button>
            <Button asChild variant="link" className="justify-self-center">
              <Link to="/shop">{t("Continue shopping", "আরও কেনাকাটা করুন")}</Link>
            </Button>
          </aside>
        </div>
      )}
      {extras.length > 0 && (
        <Section>
          <Words text={t("Goes well with it", "সাথে নিতে পারেন")} className="h-section mb-5 lg:mb-7" />
          <ProductGrid products={extras} />
        </Section>
      )}
    </>
  );
}
