import { Icon } from "@/components/ui/icon";
import { CheckIcon, CreditCardIcon, HandCoinsIcon, LockIcon, BanknoteIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "@/components/site/Go";
import { toast } from "sonner";
import { CouponBox, Totals } from "./Cart";
import { EmptyCart, useOptionText } from "@/components/site/CartSheet";
import { useForm, useRules } from "@/components/site/EnquiryForm";
import { PageHead } from "@/components/site/PageHead";
import { ProductArt, tileOf } from "@/components/site/ProductArt";
import { Button } from "@/components/ui/button";
import { RadioCard, RadioGroup } from "@/components/ui/controls";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, Input, Textarea } from "@/components/ui/form";
import { Select } from "@/components/ui/select";
import { divisions } from "@/data/locations";
import { paymentMethods } from "@/data/content";
import { useSeo, useT } from "@/lib/i18n";
import { cn, normalizeMobile, taka, track, uid } from "@/lib/utils";
import { useCart, useStore } from "@/store";

export const blankAddress = { division: "", district: "", area: "", line: "", postcode: "", recipient: "", phone: "" };
/** The rules for an address. Used here and in the account's address book. */
export const checkAddress = (v, r) => ({
  division: r.required(v.division),
  district: r.required(v.district),
  area: r.required(v.area),
  line: r.required(v.line),
  phone: v.phone.trim() ? r.mobile(v.phone) : null,
});

export function AddressFields({ form }) {
  const { t } = useT();
  const { values: v, errors: e, bind, set, setValues } = form;
  return (
    <>
      <Field label={t("Division", "বিভাগ")} error={e.division}>
        <Select
          value={v.division}
          placeholder={t("Choose", "বেছে নিন")}
          onValueChange={(d) => {
            set("division", d);
            setValues((s) => ({ ...s, division: d, district: "" }));
          }}
          options={Object.keys(divisions).map((d) => ({ value: d, label: d }))}
        />
      </Field>
      <Field label={t("District", "জেলা")} error={e.district}>
        <Select
          value={v.district}
          disabled={!v.division}
          placeholder={v.division ? t("Choose", "বেছে নিন") : t("Choose a division first", "আগে বিভাগ বেছে নিন")}
          onValueChange={(d) => set("district", d)}
          options={(divisions[v.division] ?? []).map((d) => ({ value: d, label: d }))}
        />
      </Field>
      <Field label={t("Upazila / area", "উপজেলা / এলাকা")} error={e.area}>
        <Input {...bind("area")} />
      </Field>
      <Field label={t("Postcode (optional)", "পোস্টকোড (ঐচ্ছিক)")} error={e.postcode}>
        <Input inputMode="numeric" autoComplete="postal-code" {...bind("postcode")} />
      </Field>
      <Field className="sm:col-span-2" label={t("House, road, village", "বাসা, রোড, গ্রাম")} error={e.line}>
        <Input autoComplete="street-address" {...bind("line")} />
      </Field>
      <Field label={t("Recipient, if someone else", "প্রাপক, অন্য কেউ হলে")}>
        <Input {...bind("recipient")} />
      </Field>
      <Field label={t("Recipient's mobile", "প্রাপকের মোবাইল")} error={e.phone}>
        <Input type="tel" placeholder="01XXXXXXXXX" {...bind("phone")} />
      </Field>
    </>
  );
}

function Step({ n, title, active, done, onEdit, summary, children }) {
  const { t } = useT();
  return (
    <li className="border-b py-5 first:pt-0 last:border-0 last:pb-0">
      <div className="flex items-center gap-4">
        <span
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-full border border-input text-sm",
            active && "border-marigold bg-marigold text-ink",
            done && "border-success bg-success text-background",
          )}
        >
          {done ? <Icon icon={CheckIcon} /> : n}
        </span>
        <h2 className={cn("text-xl lg:text-2xl", !active && !done && "text-muted-foreground")}>{title}</h2>
        {done && (
          <Button variant="link" className="ml-auto" onClick={onEdit}>
            {t("Change", "বদলান")}
          </Button>
        )}
      </div>
      {done && <p className="mt-1 pl-14 text-muted-foreground">{summary}</p>}
      {active && <div className="pt-6 duration-300 ease-out animate-in fade-in-0 sm:pl-14">{children}</div>}
    </li>
  );
}

export default function Checkout() {
  const { t, pick } = useT();
  const navigate = useNavigate();
  const r = useRules();
  const options = useOptionText();
  const { user, profiles, settings, branches: allBranches, placeOrder } = useStore();
  const branches = allBranches.filter((b) => b.active);
  const profile = profiles[user];
  const saved = profile?.addresses ?? [];
  const home = saved.find((a) => a.isDefault) ?? saved[0];
  const [step, setStep] = useState(1);
  const [payment, setPayment] = useState(settings.payCod ? "cod" : settings.payOnline ? "online" : "emi");
  const [how, setHow] = useState("delivery");
  const [branch, setBranch] = useState(branches[0]?.id);
  const [gateway, setGateway] = useState(false);
  const busy = useRef(false);
  const [key] = useState(uid); // one visit, one order
  const pickup = settings.pickup && how === "pickup" && branches.length > 0;
  useSeo(t("Checkout", "চেকআউট"), undefined, { noindex: true });

  const contact = useForm(
    { name: profile?.name ?? "", mobile: user ?? "", email: profile?.email ?? "" },
    (v) => ({ name: r.required(v.name), mobile: r.mobile(v.mobile), email: r.email(v.email) }),
    () => setStep(2),
  );
  const only = (a) => Object.fromEntries(Object.keys(blankAddress).map((k) => [k, a?.[k] ?? ""]));
  const address = useForm(
    { ...only(home), note: "" },
    (v) => (pickup ? {} : checkAddress(v, r)),
    () => {
      track("add_shipping_info", { shipping_tier: pickup ? "pickup" : "standard" });
      setStep(3);
    },
  );
  const cart = useCart({ district: address.values.district, pickup });
  useEffect(() => {
    if (cart.lines.length) track("begin_checkout", { value: cart.subtotal, currency: "BDT", items_count: cart.count });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!cart.lines.length && !busy.current)
    return (
      <>
        <PageHead title={t("Checkout", "চেকআউট")} />
        <EmptyCart />
      </>
    );

  const finish = () => {
    if (busy.current) return; // one click, one order
    busy.current = true;
    const { note, ...addr } = address.values;
    const res = placeOrder({
      key,
      expected: cart.total,
      customer: { ...contact.values, name: contact.values.name.trim(), mobile: normalizeMobile(contact.values.mobile) },
      address: { ...addr, phone: normalizeMobile(addr.phone) ?? "" },
      pickup,
      branch: pickup ? branch : null,
      payment,
      note: note.trim(),
    });
    if (res.error) {
      busy.current = false;
      setGateway(false);
      toast.error(
        res.error === "stock"
          ? t(`${pick(res.name)} no longer has enough stock. Change the quantity in your cart.`, `${pick(res.name)} এর স্টক কমে গেছে। কার্টে পরিমাণ কমান।`)
          : t(`The total has changed to ${taka(res.total)}. Check the summary, then order again.`, `মোট দাম বদলে ${taka(res.total)} হয়েছে। হিসাব দেখে আবার অর্ডার করুন।`),
      );
      return;
    }
    navigate(`/order/${res.order.no}`, { replace: true, viewTransition: true });
  };
  const methods = [
    settings.payCod && ["cod", BanknoteIcon, pickup ? t("Pay when you collect the product.", "পণ্য নেওয়ার সময় টাকা দিন।") : t("Pay when the product reaches you.", "পণ্য হাতে পেয়ে টাকা দিন।")],
    settings.payOnline && [
      "online",
      CreditCardIcon,
      t("Mobile wallet or card, on the payment provider's page. Simulated in this demo.", "মোবাইল ওয়ালেট বা কার্ড, পেমেন্ট প্রোভাইডারের পেজে। এই ডেমোতে সিমুলেশন।"),
    ],
    settings.payEmi && [
      "emi",
      HandCoinsIcon,
      t("We call you to discuss terms. This is a request, not an approval.", "শর্ত জানাতে আমরা কল করব। এটি অনুরোধ, অনুমোদন নয়।"),
    ],
  ].filter(Boolean);
  const v = address.values;
  const place = pickup
    ? t(`Pick up from ${pick(branches.find((b) => b.id === branch)?.name)}`, `${pick(branches.find((b) => b.id === branch)?.name)} থেকে সংগ্রহ`)
    : [v.line, v.area, v.district, v.postcode].filter(Boolean).join(", ");
  const steps = [t("Contact", "যোগাযোগ"), t("Delivery", "ডেলিভারি"), t("Payment", "পেমেন্ট"), t("Review", "যাচাই")];
  const summaries = [`${contact.values.name}, ${contact.values.mobile}`, place, pick(paymentMethods[payment])];
  const stepProps = (n) => ({ n, title: steps[n - 1], active: step === n, done: step > n, onEdit: () => setStep(n), summary: summaries[n - 1] });

  return (
    <>
      <PageHead title={t("Checkout", "চেকআউট")} />
      <div className="wrap grid items-start gap-3 pt-5 lg:grid-cols-[1fr_26rem] lg:pt-8">
        <ol className="rounded-xl bg-card px-5 py-6 sm:px-10 sm:py-9">
          <Step {...stepProps(1)}>
            <form noValidate onSubmit={contact.submit} className="grid gap-4 sm:grid-cols-2">
              <Field label={t("Full name", "পুরো নাম")} error={contact.errors.name}>
                <Input autoComplete="name" {...contact.bind("name")} />
              </Field>
              <Field label={t("Mobile number", "মোবাইল নম্বর")} error={contact.errors.mobile}>
                <Input type="tel" autoComplete="tel" placeholder="01XXXXXXXXX" {...contact.bind("mobile")} />
              </Field>
              <Field className="sm:col-span-2" label={t("Email (optional)", "ইমেইল (ঐচ্ছিক)")} error={contact.errors.email}>
                <Input type="email" autoComplete="email" {...contact.bind("email")} />
              </Field>
              <Button type="submit" size="lg" className="justify-self-start">
                {t("Continue to delivery", "ডেলিভারিতে যান")}
              </Button>
            </form>
          </Step>
          <Step {...stepProps(2)}>
            {settings.pickup && branches.length > 0 && (
              <RadioGroup value={how} onValueChange={setHow} aria-label={t("How to get it", "কীভাবে নেবেন")} className="mb-6 sm:grid-cols-2">
                <RadioCard value="delivery">{t("Deliver to my address", "আমার ঠিকানায় পাঠান")}</RadioCard>
                <RadioCard value="pickup">{t("I will collect it from a branch", "শাখা থেকে নিজে নেব")}</RadioCard>
              </RadioGroup>
            )}
            <form noValidate onSubmit={address.submit} className="grid gap-4 sm:grid-cols-2">
              {pickup ? (
                <Field className="sm:col-span-2" label={t("Branch", "শাখা")} hint={pick(branches.find((b) => b.id === branch)?.address)}>
                  <Select value={branch} onValueChange={setBranch} options={branches.map((b) => ({ value: b.id, label: pick(b.name) }))} />
                </Field>
              ) : (
                <>
                  {saved.length > 0 && (
                    <div className="flex flex-wrap gap-2 sm:col-span-2">
                      {saved.map((a) => (
                        <Button key={a.id} variant="outline" size="sm" onClick={() => address.setValues((s) => ({ ...s, ...only(a) }))}>
                          {a.label}
                        </Button>
                      ))}
                    </div>
                  )}
                  <AddressFields form={address} />
                </>
              )}
              <Field className="sm:col-span-2" label={t("Order note (optional)", "অর্ডার নোট (ঐচ্ছিক)")}>
                <Textarea rows={2} {...address.bind("note")} />
              </Field>
              <Button type="submit" size="lg" className="justify-self-start">
                {t("Continue to payment", "পেমেন্টে যান")}
              </Button>
            </form>
          </Step>
          <Step {...stepProps(3)}>
            <RadioGroup value={payment} onValueChange={setPayment} aria-label={t("Payment method", "পেমেন্ট পদ্ধতি")}>
              {methods.map(([k, icon, text]) => (
                <RadioCard key={k} value={k}>
                  <span className="flex items-center gap-3 text-lg">
                    <Icon icon={icon} className="w-6 text-brand" />
                    {pick(paymentMethods[k])}
                  </span>
                  <span className="text-muted-foreground">{text}</span>
                </RadioCard>
              ))}
            </RadioGroup>
            <Button
              size="lg"
              className="mt-6"
              onClick={() => {
                track("add_payment_info", { payment_type: payment });
                setStep(4);
              }}
            >
              {t("Review the order", "অর্ডার যাচাই করুন")}
            </Button>
          </Step>
          <Step {...stepProps(4)} done={false}>
            <p className="text-muted-foreground">
              {t("Check the products, address and total. Prices and stock are checked once more when you order.", "পণ্য, ঠিকানা ও মোট দাম দেখে নিন। অর্ডারের সময় দাম ও স্টক আবার যাচাই হবে।")}
            </p>
            {cart.advance > 0 && (
              <p className="mt-4 rounded-lg bg-muted p-4">
                {t(
                  `A battery order is confirmed after an advance of ${taka(cart.advance)}. We call you about how to pay it.`,
                  `${taka(cart.advance)} অগ্রিম পেলে ব্যাটারির অর্ডার নিশ্চিত হয়। কীভাবে দেবেন তা আমরা কল করে জানাব।`,
                )}
              </p>
            )}
            <Button size="lg" variant="accent" className="mt-6 w-full sm:w-auto" onClick={() => (payment === "online" ? setGateway(true) : finish())}>
              <Icon icon={LockIcon} />
              {payment === "online" ? t(`Pay ${taka(cart.total)}`, `${taka(cart.total)} পেমেন্ট করুন`) : t(`Place order, ${taka(cart.total)}`, `অর্ডার করুন, ${taka(cart.total)}`)}
            </Button>
            <p className="mt-4 text-sm text-muted-foreground">
              {t("By ordering you accept the", "অর্ডার করলে আপনি মেনে নিচ্ছেন আমাদের")}{" "}
              <Link to="/policy/terms" className="underline underline-offset-4 hover:text-foreground">
                {t("terms & conditions", "শর্তাবলি")}
              </Link>
              {t(".", "।")}
            </p>
          </Step>
        </ol>
        <aside className="grid gap-5 rounded-xl bg-card p-5 sm:p-8 lg:sticky lg:top-23">
          <h2 className="text-2xl">{t("Order summary", "অর্ডারের হিসাব")}</h2>
          <ul className="grid gap-3">
            {cart.lines.map((l) => (
              <li key={l.vid} className="flex items-center gap-3">
                <span style={tileOf(l.product.art)} className="tile size-18 shrink-0 rounded-lg">
                  <ProductArt art={l.product.art} sizes="5rem" />
                </span>
                <span className="min-w-0 grow text-[0.95rem] leading-snug">
                  {pick(l.product.name)}
                  <span className="block text-sm text-muted-foreground">{[options(l.variant.options), `× ${l.qty}`].filter(Boolean).join(" ")}</span>
                </span>
                <span className="tabular-nums">{taka(l.price * l.qty)}</span>
              </li>
            ))}
          </ul>
          <CouponBox />
          <Totals cart={cart} />
        </aside>
      </div>
      <Dialog open={gateway} onOpenChange={setGateway}>
        <DialogContent
          title={t("Payment simulation", "পেমেন্ট সিমুলেশন")}
          description={t(
            "The real payment provider's page opens here once MyPower signs with a gateway. No money moves in this demo.",
            "মাই পাওয়ার কোনো গেটওয়ের সাথে চুক্তি করলে এখানে তাদের আসল পেজ খুলবে। এই ডেমোতে কোনো টাকা কাটা হয় না।",
          )}
        >
          <p className="num rounded-lg bg-muted p-5 text-center text-3xl">{taka(cart.total)}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Button
              variant="outline"
              onClick={() => {
                setGateway(false);
                toast.error(
                  t("Payment failed. Your cart is unchanged, so you can try again.", "পেমেন্ট হয়নি। আপনার কার্ট আগের মতোই আছে, আবার চেষ্টা করুন।"),
                );
              }}
            >
              {t("Simulate failure", "ব্যর্থ পেমেন্ট")}
            </Button>
            <Button onClick={finish}>{t("Simulate success", "সফল পেমেন্ট")}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
