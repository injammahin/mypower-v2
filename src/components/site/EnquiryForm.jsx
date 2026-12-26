import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { CircleCheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/form";
import { useT } from "@/lib/i18n";
import { normalizeMobile } from "@/lib/utils";
import { useStore } from "@/store";

/** Shown after any request form is saved. */
export function Done({ title, children, onReset, resetLabel }) {
  return (
    <div role="status" className="rounded-xl border border-success/50 bg-success/10 p-6">
      <p className="flex items-center gap-3 text-xl font-medium">
        <Icon icon={CircleCheckIcon} className="text-2xl text-success" />
        {title}
      </p>
      <div className="mt-2">{children}</div>
      {onReset && (
        <Button variant="outline" className="mt-4" onClick={onReset}>
          {resetLabel}
        </Button>
      )}
    </div>
  );
}

/** Small form helper: values, errors and a validated submit. */
export function useForm(initial, validate, onValid) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const set = (k, v) => {
    setValues((s) => ({ ...s, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };
  return {
    values,
    errors,
    set,
    setValues,
    setErrors,
    bind: (k) => ({ value: values[k] ?? "", onChange: (e) => set(k, e.target.value) }),
    submit: (e) => {
      e?.preventDefault();
      const form = e?.currentTarget;
      const found = Object.fromEntries(Object.entries(validate(values)).filter(([, v]) => v));
      setErrors(found);
      if (Object.keys(found).length) requestAnimationFrame(() => form?.querySelector?.('[aria-invalid="true"]')?.focus());
      else onValid(values);
    },
  };
}

export function useRules() {
  const { t } = useT();
  return {
    required: (v) => (String(v ?? "").trim() ? null : t("Fill in this field", "এই ঘরটি পূরণ করুন")),
    mobile: (v) =>
      normalizeMobile(v)
        ? null
        : t("Enter an 11-digit mobile number, like 01711000000", "১১ সংখ্যার মোবাইল নম্বর দিন, যেমন 01711000000"),
    email: (v) => (!v || /^\S+@\S+\.\S+$/.test(v) ? null : t("Check the email address", "ইমেইল ঠিকানাটি দেখে নিন")),
  };
}

export function EnquiryForm({ product }) {
  const { t, pick } = useT();
  const r = useRules();
  const addRequest = useStore((s) => s.addRequest);
  const [sent, setSent] = useState(null);
  const f = useForm(
    {
      name: "",
      mobile: "",
      message: product ? t(`I want to know about ${pick(product.name)}.`, `${pick(product.name)} সম্পর্কে জানতে চাই।`) : "",
    },
    (v) => ({ name: r.required(v.name), mobile: r.mobile(v.mobile), message: r.required(v.message) }),
    (v) => setSent(addRequest("enquiry", { ...v, mobile: normalizeMobile(v.mobile), product: product?.name.en ?? "" })),
  );
  if (sent)
    return (
      <Done
        title={t("Message sent", "মেসেজ পাঠানো হয়েছে")}
        onReset={() => {
          setSent(null);
          f.setValues({ name: "", mobile: "", message: "" });
        }}
        resetLabel={t("Send another", "আরেকটি পাঠান")}
      >
        {t(`Your reference is ${sent}. We will call you.`, `আপনার রেফারেন্স ${sent}। আমরা কল করব।`)}
      </Done>
    );
  return (
    <form noValidate onSubmit={f.submit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("Name", "নাম")} error={f.errors.name}>
          <Input autoComplete="name" {...f.bind("name")} />
        </Field>
        <Field label={t("Mobile number", "মোবাইল নম্বর")} error={f.errors.mobile}>
          <Input type="tel" autoComplete="tel" placeholder="01XXXXXXXXX" {...f.bind("mobile")} />
        </Field>
      </div>
      <Field label={t("Message", "মেসেজ")} error={f.errors.message}>
        <Textarea {...f.bind("message")} />
      </Field>
      <Button type="submit" size="lg" className="justify-self-start">
        {t("Send message", "মেসেজ পাঠান")}
      </Button>
    </form>
  );
}
