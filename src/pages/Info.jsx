import { Icon } from "@/components/ui/icon";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { ArrowRightIcon, ClockIcon, InfoIcon, MailIcon, MapPinIcon, NavigationIcon, PhoneIcon, WrenchIcon } from "lucide-react";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { Link } from "@/components/site/Go";
import NotFound from "./NotFound";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { waLink } from "@/components/site/Layout";
import { Crumbs, PageHead } from "@/components/site/PageHead";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Reveal } from "@/components/site/Motion";
import { ProductArt, tileOf } from "@/components/site/ProductArt";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { easyBike, photoCredits } from "@/data/photos";
import { useSeo, useT } from "@/lib/i18n";
import { cn, track } from "@/lib/utils";
import { useStore } from "@/store";
import { useCatalog } from "@/store/catalog";

export function Brands() {
  const { t } = useT();
  const { brands } = useCatalog();
  const products = useStore((s) => s.products).filter((p) => p.status === "published");
  useSeo(t("Brands", "ব্র্যান্ড"));
  return (
    <>
      <PageHead
        title={t("Brands", "ব্র্যান্ড")}
        intro={t("Choose a brand to see its products.", "পণ্য দেখতে একটি ব্র্যান্ড বেছে নিন।")}
      />
      <ul className="wrap grid grid-cols-2 gap-2 pt-5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 lg:pt-8">
        {brands.map((b, i) => {
          const own = products.filter((p) => p.brand === b.slug);
          return (
            <Reveal as="li" key={b.slug} delay={i * 0.04} className="min-w-0">
              <Link to={`/brand/${b.slug}`} className="group flex h-full flex-col rounded-xl bg-card p-2 transition-shadow duration-300 hover:shadow-[0_18px_40px_-22px_rgb(20_33_29/0.45)]">
                <span style={tileOf(own[0]?.art)} className="tile aspect-[4/3] rounded-lg">
                  {own.length > 0 && <ProductArt art={own[0].art} className="transition-transform duration-500 ease-out group-hover:scale-105" />}
                </span>
                <span className="px-2 pb-2 pt-3 sm:px-3">
                  <span className="block text-xl leading-tight tracking-[-0.02em] [font-stretch:118%] sm:text-2xl">{b.name}</span>
                  <span className="mt-0.5 block text-muted-foreground">{own.length ? t(own.length === 1 ? "1 product" : `${own.length} products`, `${own.length}টি পণ্য`) : t("Coming soon", "শীঘ্রই আসছে")}</span>
                </span>
              </Link>
            </Reveal>
          );
        })}
      </ul>
    </>
  );
}

export function Branches() {
  const { t, pick } = useT();
  const branches = useStore((s) => s.branches).filter((b) => b.active);
  useSeo(t("Branches", "শাখা"));
  return (
    <>
      <PageHead title={t("Branches", "শাখা")} intro={t("Visit us, or call before you come to check stock.", "আমাদের কাছে আসুন, অথবা আসার আগে কল করে স্টক জেনে নিন।")} />
      <div className="wrap grid gap-3 pt-5 md:grid-cols-2 lg:pt-8">
        {branches.map((b) => {
          // A pin is used only when someone entered checked coordinates. Otherwise Maps searches for the address.
          const place = b.lat && b.lng ? `${b.lat},${b.lng}` : b.address.en;
          return (
            <div key={b.id} className="flex flex-col rounded-xl bg-card p-7 sm:p-10">
              <h2 className="text-3xl lg:text-4xl">{pick(b.name)}</h2>
              <ul className="mt-6 grid gap-2.5">
                {[
                  [MapPinIcon, pick(b.address)],
                  [PhoneIcon, b.phone],
                  [MailIcon, b.email],
                  [ClockIcon, pick(b.hours)],
                  [WrenchIcon, pick(b.services)],
                ]
                  .filter(([, text]) => text)
                  .map(([icon, text]) => (
                    <li key={text} className="flex gap-3">
                      <Icon icon={icon} className="mt-1 w-4 text-brand" />
                      {text}
                    </li>
                  ))}
              </ul>
              <div className="mt-auto flex flex-wrap gap-3 pt-8">
                <Button asChild>
                  <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`} target="_blank" rel="noreferrer">
                    <Icon icon={NavigationIcon} />
                    {t("Directions", "পথ দেখুন")}
                  </a>
                </Button>
                {b.phone && (
                  <Button asChild variant="outline">
                    <a href={`tel:${b.phone}`} onClick={() => track("click_to_call", { placement: "branch" })}>
                      {t("Call", "কল করুন")}
                    </a>
                  </Button>
                )}
              </div>
            </div>
          );
        })}
        <div className="grid place-content-center rounded-xl bg-muted p-10 text-center">
          <p className="text-xl">{t("More branches are on the way", "আরও শাখা আসছে")}</p>
          <p className="mt-1 max-w-[36ch] text-muted-foreground">{t("Addresses appear here as soon as they are confirmed.", "ঠিকানা নিশ্চিত হলেই এখানে দেখা যাবে।")}</p>
        </div>
      </div>
    </>
  );
}

export function About() {
  const { t } = useT();
  useSeo(t("About MyPower", "আমাদের কথা"));
  return (
    <>
      <PageHead
        title={t("Power for the people who keep Bangladesh moving", "যারা বাংলাদেশকে সচল রাখেন, তাদের জন্য শক্তি")}
        crumbs={<Crumbs items={[[t("About MyPower", "আমাদের কথা")]]} />}
      />
      <img
        src={easyBike.src}
        srcSet={easyBike.srcSet}
        sizes="100vw"
        alt={t("A battery rickshaw carrying a passenger", "যাত্রীসহ একটি ব্যাটারিচালিত রিকশা")}
        className="wrap mt-6 block aspect-[3/2] rounded-xl object-cover object-[50%_58%] lg:mt-8 lg:aspect-[5/2] lg:object-[50%_42%]"
      />
      <div className="wrap grid gap-6 pt-10 lg:grid-cols-2 lg:gap-20 lg:pt-14">
        <div className="text-xl leading-relaxed lg:text-2xl">
          <p>
            {t(
              "An easy-bike driver earns by the trip, so a battery is a working tool. MyPower Technology sells LiFePO₄ lithium packs for easy-bikes and shows the numbers that matter: voltage, capacity, energy, size and weight.",
              "ইজি বাইক চালকের আয় হয় প্রতি ট্রিপে, তাই ব্যাটারি তার কাজের হাতিয়ার। মাই পাওয়ার টেকনোলজি ইজি বাইকের জন্য LiFePO₄ লিথিয়াম ব্যাটারি বিক্রি করে এবং দরকারি সব তথ্য পরিষ্কার জানায়: ভোল্টেজ, ক্যাপাসিটি, শক্তি, মাপ ও ওজন।",
            )}
          </p>
        </div>
        <div className="grid content-start gap-7 text-muted-foreground lg:pt-1.5 lg:text-lg">
          <p>
            {t(
              "We also sell mobile phones, audio, smartwatches and accessories, online and from our Dhaka head office.",
              "আমরা মোবাইল ফোন, অডিও, স্মার্টওয়াচ ও এক্সেসরিজও বিক্রি করি, অনলাইনে এবং ঢাকার হেড অফিস থেকে।",
            )}
          </p>
          <div className="flex gap-3">
            <Button asChild variant="default">
              <Link to="/category/lithium-batteries">{t("See the batteries", "ব্যাটারি দেখুন")}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/contact">{t("Contact us", "যোগাযোগ করুন")}</Link>
            </Button>
          </div>
        </div>
      </div>
      <section className="wrap pt-14 lg:pt-22">
        <h2 className="h-section mb-8">{t("Three batteries, drawn to scale", "তিনটি ব্যাটারি, আসল মাপের অনুপাতে")}</h2>
        <div className="grid items-end gap-5 sm:grid-cols-[700fr_840fr_955fr]">
          {[
            ["b51", "51.2V 178Ah", 700, "mypower-51-2v-178ah"],
            ["b64s", "64V 178Ah", 840, "mypower-64v-178ah"],
            ["b64l", "64V 206Ah", 955, "mypower-64v-206ah"],
          ].map(([img, name, mm, slug]) => (
            <Link
              key={img}
              to={`/product/${slug}`}
              className="group w-[var(--w)] sm:w-auto"
              style={{ "--w": `${(mm / 955) * 100}%` }}
            >
              <ProductArt
                art={{ type: "battery", img }}
                sizes="(min-width: 640px) 30vw, 92vw"
                className="h-auto p-0 transition-transform duration-700 ease-out group-hover:-translate-y-1"
              />
              <span className="mt-8 flex justify-between gap-3 border-t pt-4 text-sm">
                {name}
                <span className="tabular-nums text-muted-foreground">{mm} mm</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

export function Contact() {
  const { t, pick } = useT();
  const s = useStore((x) => x.settings);
  useSeo(t("Contact", "যোগাযোগ"));
  return (
    <>
      <PageHead
        title={t("Contact", "যোগাযোগ")}
        intro={t("Call, message or write. A person answers.", "কল করুন, মেসেজ দিন বা লিখুন। একজন মানুষই উত্তর দেবেন।")}
      />
      <div className="wrap grid gap-3 pt-5 lg:grid-cols-[1fr_1.2fr] lg:pt-8">
        <ul className="rounded-xl bg-card px-5 py-2 sm:px-10 sm:py-4">
          {[
            [PhoneIcon, t("Call us", "কল করুন"), s.phone, `tel:${s.phone}`],
            [faWhatsapp, "WhatsApp", t("Send a message", "মেসেজ পাঠান"), waLink(s.phone)],
            [MailIcon, t("Email", "ইমেইল"), s.email, `mailto:${s.email}`],
            [
              MapPinIcon,
              t("Visit us", "আমাদের ঠিকানা"),
              pick(s.address),
              `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address.en)}`,
            ],
            pick(s.hours) && [ClockIcon, t("Open", "খোলা থাকে"), pick(s.hours)],
          ].filter(Boolean).map(([icon, label, value, href]) => (
            <li key={label} className="border-b last:border-0">
              <a
                href={href}
                {...(href?.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                className="group flex items-start gap-5 py-6"
              >
                <Icon icon={icon} className="mt-1 w-6 text-xl text-brand" />
                <span className="min-w-0">
                  <span className="block text-sm text-muted-foreground">{label}</span>
                  <span className="mt-0.5 block break-words underline-offset-4 group-hover:underline lg:text-lg">{value}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <div className="rounded-xl bg-card p-5 sm:p-10">
          <h2 className="mb-6 text-2xl">{t("Ask us anything", "প্রশ্ন আছে? জানান")}</h2>
          <EnquiryForm />
        </div>
      </div>
    </>
  );
}

export function Faq() {
  const { t, pick } = useT();
  const faqs = useStore((s) => s.faqs);
  const [q, setQ] = useState("");
  useSeo(t("FAQs", "সাধারণ প্রশ্ন"), undefined, {
    data: {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: pick(f.q), acceptedAnswer: { "@type": "Answer", text: pick(f.a) } })),
    },
  });
  const list = faqs.filter((f) =>
    [f.q, f.a, f.topic].some((x) => Object.values(x).join(" ").toLowerCase().includes(q.toLowerCase())),
  );
  const topics = [...new Set(list.map((f) => pick(f.topic)))];
  return (
    <>
      <PageHead title={t("Common questions", "সাধারণ প্রশ্ন")} />
      <div className="wrap pt-5 *:max-w-4xl lg:pt-8">
        <Input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label={t("Search questions", "প্রশ্ন খুঁজুন")}
          placeholder={t("Search questions", "প্রশ্ন খুঁজুন")}
          className="h-14 rounded-full bg-card px-6 text-lg"
        />
        {topics.map((topic) => (
          <section key={topic} className="mt-3 rounded-xl bg-card px-5 pb-2 pt-6 sm:px-8">
            <h2 className="mb-1 text-xl">{topic}</h2>
            <Accordion type="multiple">
              {list
                .filter((f) => pick(f.topic) === topic)
                .map((f) => (
                  <AccordionItem key={f.id} value={f.id} title={pick(f.q)}>
                    {pick(f.a)}
                  </AccordionItem>
                ))}
            </Accordion>
          </section>
        ))}
        {!list.length && (
          <p className="py-10 text-lg">
            {t("No question matches.", "মিলে এমন প্রশ্ন নেই।")}{" "}
            <Link to="/contact" className="underline underline-offset-4 hover:text-brand">
              {t("Ask us", "আমাদের জিজ্ঞেস করুন")}
            </Link>
          </p>
        )}
      </div>
    </>
  );
}

export function Policy() {
  const { slug } = useParams();
  const { t, pick } = useT();
  const pages = useStore((s) => s.pages).filter((x) => x.status !== "hidden");
  const p = pages.find((x) => x.id === slug);
  useSeo(p ? pick(p.seoTitle) || pick(p.title) : "404", p ? pick(p.seoText) || pick(p.body[0]?.text) : undefined);
  if (!p) return <NotFound />;
  return (
    <>
      <PageHead title={pick(p.title)} crumbs={<Crumbs items={[[t("Policies", "নীতিমালা")], [pick(p.title)]]} />} />
      <div className="wrap grid gap-10 pt-10 lg:grid-cols-[15rem_1fr]">
        <nav className="flex flex-wrap gap-x-5 gap-y-1 lg:block">
          {pages.map((v) => (
            <Link
              key={v.id}
              to={`/policy/${v.id}`}
              aria-current={v.id === slug ? "page" : undefined}
              className={cn(
                "block py-1.5",
                v.id === slug ? "text-brand" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {pick(v.title)}
            </Link>
          ))}
        </nav>
        <div className="max-w-[70ch]">
          {p.status === "review" && (
            <p className="mb-8 flex gap-3 rounded-lg bg-muted p-4">
              <Icon icon={InfoIcon} className="mt-1" />
              {t(
                "Draft text for review. MyPower must approve the final wording before launch.",
                "পর্যালোচনার জন্য খসড়া। লঞ্চের আগে মাই পাওয়ার চূড়ান্ত লেখা অনুমোদন করবে।",
              )}
            </p>
          )}
          {p.body.map(({ heading, text }) => (
            <section key={heading.en} className="mb-7">
              <h2 className="text-2xl">{pick(heading)}</h2>
              <p className="mt-1 whitespace-pre-line text-lg">{pick(text)}</p>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}

/** Names the photographers whose licence asks for it. */
export function Credits() {
  const { t } = useT();
  const title = t("Photo credits", "ছবির কৃতজ্ঞতা");
  useSeo(title);
  return (
    <>
      <PageHead
        title={title}
        intro={t(
          "Sample products use stock photos. The item you receive may look different.",
          "নমুনা পণ্যে স্টক ছবি ব্যবহার করা হয়েছে। আসল পণ্য দেখতে ভিন্ন হতে পারে।",
        )}
      />
      <div className="wrap pt-10 *:max-w-3xl">
        <ul>
          {photoCredits.map((c) => (
            <li key={c.link} className="flex flex-wrap justify-between gap-x-6 border-b py-4">
              <a href={c.link} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
                {c.title}, {c.by}
              </a>
              <a href={c.licenseUrl} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground">
                {c.license}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-muted-foreground">
          {t(
            "Photos were cropped, resized or had their background removed. Other stock photos are from Unsplash.",
            "ছবিগুলো ক্রপ ও ছোট করা হয়েছে এবং কিছু ছবির ব্যাকগ্রাউন্ড সরানো হয়েছে। অন্য স্টক ছবিগুলো Unsplash থেকে নেওয়া।",
          )}
        </p>
      </div>
    </>
  );
}
