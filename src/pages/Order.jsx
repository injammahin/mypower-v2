import { Icon } from "@/components/ui/icon";
import { CheckIcon, PrinterIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { Link } from "@/components/site/Go";
import { Totals } from "./Cart";
import NotFound from "./NotFound";
import { useOptionText } from "@/components/site/CartSheet";
import { useForm, useRules } from "@/components/site/EnquiryForm";
import { Logo } from "@/components/site/Logo";
import { PageHead } from "@/components/site/PageHead";
import { Reveal, Words } from "@/components/site/Motion";
import { ProductArt, tileOf } from "@/components/site/ProductArt";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/form";
import { orderFlow, orderStatuses, paymentMethods, paymentStatuses } from "@/data/content";
import { useSeo, useT } from "@/lib/i18n";
import { scrollToY } from "@/lib/scroll";
import { cn, formatDate, formatDateTime, normalizeMobile, taka } from "@/lib/utils";
import { useStore } from "@/store";

export function Timeline({ order }) {
  const { pick, lang } = useT();
  const usual = orderFlow(order);
  // Cancelled and returned orders show what really happened instead of the usual path.
  const steps = usual.includes(order.status) ? usual : [...new Set(order.history.map((h) => h.status))];
  return (
    <ol className="grid sm:grid-flow-col sm:auto-cols-fr">
      {steps.map((s, i) => {
        const at = order.history.findLast((h) => h.status === s)?.at;
        const bad = ["cancelled", "returned"].includes(s);
        return (
          <li
            key={s}
            aria-current={s === order.status ? "step" : undefined}
            className="relative flex gap-4 pb-6 last:pb-0 sm:block sm:pb-0"
          >
            {i < steps.length - 1 && (
              <span
                className={cn(
                  "absolute left-[1.1rem] top-9 h-[calc(100%-2.25rem)] w-px sm:left-9 sm:top-[1.1rem] sm:h-px sm:w-[calc(100%-2.25rem)]",
                  order.history.some((h) => h.status === steps[i + 1]) ? "bg-leaf" : "bg-border",
                )}
              />
            )}
            <span
              className={cn(
                "relative grid size-9 shrink-0 place-items-center rounded-full border border-input bg-card",
                at && "border-leaf bg-leaf text-white",
                bad && "border-destructive bg-destructive text-background",
              )}
            >
              {at && <Icon icon={bad ? XIcon : CheckIcon} />}
            </span>
            <span className="sm:mt-2 sm:block">
              <span className={cn("block", !at && "text-muted-foreground")}>{pick(orderStatuses[s])}</span>
              {at && <span className="text-sm text-muted-foreground">{formatDateTime(at, lang)}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Cancel before we confirm, or ask to return after delivery. Both need a reason, and staff decide on returns. */
function CustomerActions({ order }) {
  const { t } = useT();
  const { customerOrder, settings } = useStore();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const cancel = order.status === "pending";
  const canReturn = ["delivered", "completed"].includes(order.status);
  if ((!cancel && !canReturn))
    return order.status === "return_requested" ? (
      <p className="rounded-lg bg-muted p-4">{t(`We have your return request and will call you. Questions? ${settings.phone}`, `রিটার্নের অনুরোধ পেয়েছি, আমরা কল করব। প্রশ্ন থাকলে ${settings.phone}`)}</p>
    ) : null;
  return (
    <div className="no-print border-t pt-6">
      {open ? (
        <form
          className="grid max-w-md gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!customerOrder(order.no, cancel ? "cancelled" : "return_requested", reason)) setError(t("Write a short reason", "ছোট করে কারণ লিখুন"));
          }}
        >
          <Field label={cancel ? t("Why do you want to cancel?", "কেন বাতিল করতে চান?") : t("Why do you want to return it?", "কেন ফেরত দিতে চান?")} error={error}>
            <Textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} />
          </Field>
          <div className="flex gap-2">
            <Button type="submit" variant="destructive">
              {cancel ? t("Cancel this order", "অর্ডার বাতিল করুন") : t("Send return request", "রিটার্নের অনুরোধ পাঠান")}
            </Button>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              {t("Keep the order", "অর্ডার রাখুন")}
            </Button>
          </div>
        </form>
      ) : (
        <Button variant="outline" onClick={() => setOpen(true)}>
          {cancel ? t("Cancel order", "অর্ডার বাতিল") : t("Request a return", "রিটার্নের অনুরোধ")}
        </Button>
      )}
    </div>
  );
}

export function OrderBody({ order }) {
  const { t, pick, lang } = useT();
  const options = useOptionText();
  const branch = useStore((s) => s.branches.find((b) => b.id === order.branch));
  return (
    <div className="grid gap-8">
      <div className="hidden justify-between print:flex">
        <Logo />
        <span>{formatDate(order.createdAt, lang)}</span>
      </div>
      <Timeline order={order} />
      <ul className="border-t">
        {order.items.map((i) => (
          <li key={i.vid} className="flex items-center gap-4 border-b py-3">
            <span style={tileOf(i.art)} className="tile size-18 shrink-0 rounded-lg">
              <ProductArt art={i.art} sizes="5rem" />
            </span>
            <span className="min-w-0 grow">
              <span>{pick(i.name)}</span>
              <span className="block text-sm text-muted-foreground">
                {[options(i.options), `${taka(i.price)} × ${i.qty}`].filter(Boolean).join(", ")}
              </span>
            </span>
            <strong className="tabular-nums">{taka(i.price * i.qty)}</strong>
          </li>
        ))}
      </ul>
      <div className="grid gap-8 sm:grid-cols-2">
        <div className="grid content-start gap-4">
          <div>
            <h3 className="mb-1 text-lg">{order.address ? t("Deliver to", "ডেলিভারির ঠিকানা") : t("Collect from", "যেখান থেকে নেবেন")}</h3>
            <p>
              {order.address?.recipient || order.customer.name}
              <br />
              {order.address?.phone || order.customer.mobile}
              <br />
              {order.address
                ? [order.address.line, order.address.area, order.address.district, order.address.postcode].filter(Boolean).join(", ")
                : [pick(branch?.name), pick(branch?.address)].filter(Boolean).join(", ")}
            </p>
            {order.courier?.name && (
              <p className="mt-2 text-muted-foreground">
                {t("Courier", "কুরিয়ার")}: {[order.courier.name, order.courier.code].filter(Boolean).join(", ")}
              </p>
            )}
          </div>
          <div>
            <h3 className="mb-1 text-lg">{t("Payment", "পেমেন্ট")}</h3>
            <p>
              {pick(paymentMethods[order.payment.method])}: {pick(paymentStatuses[order.payment.status])}
            </p>
          </div>
        </div>
        <Totals cart={order.totals} />
      </div>
      <CustomerActions order={order} />
    </div>
  );
}

export function OrderConfirmation() {
  const { no } = useParams();
  const { t } = useT();
  const order = useStore((s) => s.orders.find((o) => o.no === no));
  useSeo(t("Order received", "অর্ডার পাওয়া গেছে"), undefined, { noindex: true });
  if (!order) return <NotFound />;
  return (
    <>
      <header className="no-print wrap mt-3 rounded-xl bg-marigold text-ink lg:mt-4">
        <div className="mx-auto max-w-4xl px-6 pb-22 pt-10 lg:pb-26 lg:pt-14">
          <Words as="h1" now text={t("We have your order", "আপনার অর্ডার পেয়েছি")} className="h-section" />
          <p className="mt-5 text-xl">
            {t("Order number", "অর্ডার নম্বর")} <span className="num inline-block whitespace-nowrap text-2xl">{order.no}</span>
          </p>
          <p className="mt-1 text-lg">
            {order.payment.method === "emi"
              ? t("Next, we call you to discuss EMI terms. The request is not approved yet.", "এরপর EMI এর শর্ত জানাতে আমরা কল করব। অনুরোধটি এখনও অনুমোদিত নয়।")
              : t(`Next, we call ${order.customer.mobile} to confirm it.`, `এরপর নিশ্চিত করতে আমরা ${order.customer.mobile} নম্বরে কল করব।`)}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/track">{t("Track order", "অর্ডার ট্র্যাক")}</Link>
            </Button>
            <Button size="lg" variant="outline" onClick={() => window.print()}>
              <Icon icon={PrinterIcon} />
              {t("Print invoice", "ইনভয়েস প্রিন্ট")}
            </Button>
          </div>
        </div>
      </header>
      <Reveal className="wrap relative -mt-14 max-w-4xl! print:mt-0">
        <div className="rounded-xl bg-card p-6 sm:p-10">
          <OrderBody order={order} />
        </div>
      </Reveal>
    </>
  );
}

export function Track() {
  const { t, pick, lang } = useT();
  const r = useRules();
  const orders = useStore((s) => s.orders);
  const [found, setFound] = useState(null);
  const order = orders.find((o) => o.no === found);
  useSeo(t("Track order", "অর্ডার ট্র্যাক"));
  const f = useForm(
    { no: "", mobile: "" },
    (v) => ({ no: r.required(v.no), mobile: r.mobile(v.mobile) }),
    (v) => {
      const o = orders.find((x) => x.no === v.no.trim().toUpperCase() && x.customer.mobile === normalizeMobile(v.mobile));
      if (o) setFound(o.no);
      else f.setErrors({ no: t("No order matches this number and mobile. Check both.", "এই নম্বর ও মোবাইলে কোনো অর্ডার নেই। দুটোই দেখে নিন।") });
    },
  );
  return (
    <>
      <PageHead
        title={t("Track order", "অর্ডার ট্র্যাক")}
        intro={t("Use the order number and the mobile number you ordered with.", "অর্ডার নম্বর ও অর্ডারের মোবাইল নম্বর দিন।")}
      />
      <div className="wrap pt-5 lg:pt-8">
        <form noValidate onSubmit={f.submit} className="grid max-w-4xl items-start gap-4 rounded-xl bg-card p-5 sm:p-8 sm:grid-cols-[1fr_1fr_auto]">
          <Field label={t("Order number", "অর্ডার নম্বর")} error={f.errors.no}>
            <Input placeholder="MP-2026-000017" {...f.bind("no")} />
          </Field>
          <Field label={t("Mobile number", "মোবাইল নম্বর")} error={f.errors.mobile}>
            <Input type="tel" placeholder="01XXXXXXXXX" {...f.bind("mobile")} />
          </Field>
          <Button type="submit" className="h-12 sm:mt-[1.85rem]">
            {t("Find order", "অর্ডার খুঁজুন")}
          </Button>
        </form>
        {order && (
          <Reveal key={order.no} className="mt-3 rounded-xl bg-card p-6 sm:p-10">
            <h2 className="num mb-7 text-3xl">{order.no}</h2>
            <OrderBody order={order} />
          </Reveal>
        )}
        {orders.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-5 text-2xl">{t("Orders from this device", "এই ডিভাইসের অর্ডার")}</h2>
            <ul className="grid gap-2">
              {orders.map((o) => (
                <li key={o.no}>
                  <button
                    type="button"
                    aria-pressed={o.no === found}
                    onClick={() => {
                      setFound(o.no);
                      scrollToY(0);
                    }}
                    className="flex w-full flex-wrap items-center gap-x-8 gap-y-1 rounded-lg bg-card px-5 py-4 text-left transition-colors hover:bg-ink hover:text-white"
                  >
                    <span className="num text-lg">{o.no}</span>
                    <span className="opacity-70">{formatDate(o.createdAt, lang)}</span>
                    <span>{pick(orderStatuses[o.status])}</span>
                    <span className="ml-auto tabular-nums">{taka(o.totals.total)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
