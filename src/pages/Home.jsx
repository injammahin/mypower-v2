import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { ArrowRightIcon, BanknoteIcon, CheckIcon, HandCoinsIcon, PhoneIcon, ShieldCheckIcon, TruckIcon } from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";
import { Hero } from "@/components/home/Hero";
import { Link } from "@/components/site/Go";
import { waLink } from "@/components/site/Layout";
import { Reveal, Section, Words } from "@/components/site/Motion";
import { ProductArt, tileOf } from "@/components/site/ProductArt";
import { ProductGrid } from "@/components/site/ProductCard";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/controls";
import { Icon } from "@/components/ui/icon";
import { easyBike } from "@/data/photos";
import { useSeo, useT } from "@/lib/i18n";
import { cn, taka, track } from "@/lib/utils";
import { useStore } from "@/store";
import { categoryCut, shortName, useCatalog } from "@/store/catalog";

const priceOf = (p) => Math.min(...p.variants.map((v) => v.sale ?? v.price));

/** The three batteries drawn to one scale against the visitor's own battery bay. The full width is 1100 mm. */
const FULL = 1100;
function Fit() {
  const { t } = useT();
  const packs = useStore((s) => s.products).filter((p) => p.pack && p.status === "published");
  const settings = useStore((s) => s.settings);
  const [volts, setVolts] = useState(64);
  const [bay, setBay] = useState(900);
  const right = packs.filter((p) => p.pack.volts === volts);
  const best = right.filter((p) => p.pack.len <= bay).at(-1);
  const name = (p) => `${p.pack.volts}V ${p.pack.ah}Ah`;
  return (
    <Section id="fit">
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.5fr] lg:items-end">
        <Words text={t("Will it fit your easy-bike?", "আপনার ইজি বাইকে মানাবে?")} className="h-section max-w-[10em]" />
        <Reveal className="grid gap-7 sm:grid-cols-[auto_1fr] sm:gap-12">
          <div>
            <p className="mb-3 text-muted-foreground">{t("Controller voltage", "কন্ট্রোলারের ভোল্টেজ")}</p>
            <div role="radiogroup" aria-label={t("Controller voltage", "কন্ট্রোলারের ভোল্টেজ")} className="flex w-fit rounded-full bg-card p-1">
              {[51.2, 64].map((v) => (
                <button key={v} type="button" role="radio" aria-checked={volts === v} onClick={() => setVolts(v)} className="relative h-12 rounded-full px-6 text-lg tabular-nums">
                  {volts === v && <motion.span layoutId="volts" transition={{ type: "spring", bounce: 0.2, duration: 0.6 }} className="absolute inset-0 rounded-full bg-ink" />}
                  <span className={cn("relative transition-colors duration-300", volts === v && "text-white")}>{v}V</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="flex items-baseline justify-between gap-4 text-muted-foreground">
              {t("Length of the battery bay", "ব্যাটারি রাখার জায়গার দৈর্ঘ্য")}
              <span className="num text-2xl text-foreground">{bay} mm</span>
            </p>
            <Slider value={[bay]} min={600} max={FULL} step={5} labels={[t("Length of the battery bay in millimetres", "ব্যাটারি রাখার জায়গার দৈর্ঘ্য, মিলিমিটারে")]} onValueChange={([v]) => setBay(v)} className="mt-3" />
          </div>
        </Reveal>
      </div>

      <Reveal className="relative mt-12 rounded-xl bg-card px-4 pb-5 pt-14 sm:px-10 sm:pb-8 lg:mt-16">
        <div className="relative">
          {/* The bay: a green zone that ends where the visitor's space ends. */}
          <div className="absolute -bottom-1 -top-3 left-0 w-full lg:w-[60%]">
            <div className="absolute inset-y-0 left-0 rounded-l-2xl border-r-2 border-leaf bg-leaf/10" style={{ width: `${(bay / FULL) * 100}%` }}>
              <span className="absolute -top-8 right-0 translate-x-1/2 whitespace-nowrap rounded-full bg-leaf px-3 py-1 text-sm tabular-nums text-white">{bay} mm</span>
            </div>
          </div>
          <ul className="relative grid gap-3 py-3 sm:gap-5">
            {packs.map((p) => {
              const spare = bay - p.pack.len;
              const same = p.pack.volts === volts;
              const ok = same && spare >= 0;
              return (
                <li key={p.id}>
                  <Link to={`/product/${p.slug}`} className="group grid items-center gap-y-1 lg:grid-cols-[60%_1fr]">
                    <span className="block" style={{ width: `${(p.pack.len / FULL) * 100}%` }}>
                      <ProductArt art={p.art} sizes="(min-width: 1024px) 70rem, 90vw" className={cn("h-auto w-full p-0 transition-[opacity,filter] duration-500", !ok && "opacity-30 grayscale")} />
                    </span>
                    <span className="flex flex-wrap items-baseline gap-x-5 gap-y-0.5 pb-3 pl-2 lg:pb-0 lg:pl-12 lg:text-lg">
                      <span className="text-lg transition-colors group-hover:text-brand lg:w-full lg:text-3xl lg:tracking-[-0.02em] lg:[font-stretch:116%]">{name(p)}</span>
                      <span className="tabular-nums">{taka(priceOf(p))}</span>
                      <span className={cn("flex items-center gap-1.5 text-[0.95rem] lg:text-lg", ok ? "text-success" : "text-muted-foreground")}>
                        {ok && <Icon icon={CheckIcon} />}
                        {!same
                          ? t(`Needs a ${p.pack.volts}V controller`, `${p.pack.volts}V কন্ট্রোলার লাগবে`)
                          : ok
                            ? t(`Fits, ${spare} mm to spare`, `মানাবে, ${spare} মিমি জায়গা থাকবে`)
                            : t(`${-spare} mm too long`, `${-spare} মিমি বেশি লম্বা`)}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </Reveal>
      <div className="mt-7 flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
        <p className="max-w-[56ch] text-lg" aria-live="polite">
          {best
            ? t(`The ${name(best)} is the largest that fits. `, `${name(best)} সবচেয়ে বড় যেটি মানাবে। `)
            : t("No battery of this voltage is that short. Ask our team. ", "এই ভোল্টেজের কোনো ব্যাটারি এত ছোট নয়। আমাদের টিমকে জিজ্ঞেস করুন। ")}
          <span className="text-muted-foreground">{t("The bay must also be at least 435 mm wide and 255 mm high.", "জায়গাটি কমপক্ষে 435 মিমি চওড়া ও 255 মিমি উঁচু হতে হবে।")}</span>
        </p>
        {best ? (
          <Button asChild size="lg">
            <Link to={`/product/${best.slug}`}>
              {t(`See the ${name(best)}`, `${name(best)} দেখুন`)}
              <Icon icon={ArrowRightIcon} />
            </Link>
          </Button>
        ) : (
          <Button asChild size="lg">
            <a href={`tel:${settings.phone}`}>
              <Icon icon={PhoneIcon} />
              {settings.phone}
            </a>
          </Button>
        )}
      </div>
    </Section>
  );
}

/** What people ask before they pay. */
function Services() {
  const { t } = useT();
  const settings = useStore((s) => s.settings);
  const items = [
    settings.payCod && [BanknoteIcon, t("Cash on delivery", "ক্যাশ অন ডেলিভারি"), t("Or pay online", "অথবা অনলাইনে পেমেন্ট")],
    [TruckIcon, t(`Delivery from ${taka(settings.feeDhaka)}`, `ডেলিভারি ${taka(settings.feeDhaka)} থেকে`), t("Batteries: we confirm by phone", "ব্যাটারি: ফোনে নিশ্চিত করি")],
    [ShieldCheckIcon, t("30 + 20 months", "৩০ + ২০ মাস"), t("Battery guarantee and warranty", "ব্যাটারির গ্যারান্টি ও ওয়ারেন্টি")],
    settings.payEmi && [HandCoinsIcon, t("EMI on request", "অনুরোধে কিস্তি"), t("Ask us before you buy", "কেনার আগে জেনে নিন")],
  ].filter(Boolean);
  return (
    <ul className="wrap mt-3 grid grid-cols-2 gap-x-3 gap-y-5 rounded-xl bg-card px-4 py-5 sm:p-6 lg:grid-cols-4 lg:px-8">
      {items.map(([icon, title, text]) => (
        <li key={title} className="flex items-start gap-3 sm:items-center">
          <Icon icon={icon} className="shrink-0 text-[1.6rem] text-brand max-sm:mt-0.5" />
          <span className="min-w-0 leading-snug">
            <span className="block">{title}</span>
            <span className="block text-[0.9rem] text-muted-foreground">{text}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Head({ title, to, link, children }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 lg:mb-7">
      <Words text={title} className="h-section" />
      {children}
      {to && (
        <Link to={to} className="line-link pb-0.5">
          {link}
        </Link>
      )}
    </div>
  );
}

/** The deepest level of the catalogue, so one tap lands on the right shelf. */
function Categories() {
  const { t, pick } = useT();
  const { top, children } = useCatalog();
  const shelves = top.flatMap((c) => (children(c.slug).length ? children(c.slug) : [c]));
  return (
    <Section className="pt-8 lg:pt-12">
      <Head title={t("Shop by category", "ক্যাটাগরি অনুযায়ী")} to="/shop" link={t("See all products", "সব পণ্য দেখুন")} />
      <ul className="grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-5 sm:gap-x-3 lg:grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))]">
        {shelves.map((c) => {
          const art = categoryCut(c);
          return (
            <li key={c.slug} className="min-w-0">
              <Link to={`/category/${c.slug}`} className="group block text-center">
                <span style={tileOf(art)} className="tile aspect-square rounded-xl">
                  <ProductArt art={art} sizes="(min-width: 1024px) 10rem, 32vw" className="p-[14%] transition-transform duration-500 ease-out group-hover:scale-108" />
                </span>
                <span className="mt-2.5 block text-balance leading-tight">{pick(shortName(c))}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

function Offers() {
  const { t } = useT();
  const products = useStore((s) => s.products).filter((p) => p.status === "published" && p.variants.some((v) => v.sale != null));
  if (!products.length) return null;
  const off = (p) => Math.max(...p.variants.map((v) => (v.sale != null ? 1 - v.sale / v.price : 0)));
  return (
    <Section>
      <Head title={t("On offer now", "এখন অফারে")} to="/offers" link={t("See all offers", "সব অফার দেখুন")} />
      <ProductGrid products={products.sort((a, b) => off(b) - off(a)).slice(0, 4)} />
    </Section>
  );
}

/** One shelf at a time, chosen with the tabs. */
function Shelves() {
  const { t, pick } = useT();
  const { top, inside } = useCatalog();
  const products = useStore((s) => s.products).filter((p) => p.status === "published");
  const [open, setOpen] = useState("lithium-batteries");
  const shelf = top.find((c) => c.slug === open) ?? top[0];
  const own = products.filter((p) => inside(p, shelf.slug));
  const short = own.length < 4;
  return (
    <Section>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 lg:mb-7">
        <Words text={t("Find it fast", "দ্রুত খুঁজে নিন")} className="h-section" />
        <div role="group" aria-label={t("Choose a category", "ক্যাটাগরি বেছে নিন")} className="-mx-3 flex gap-1.5 overflow-x-auto px-3 [scrollbar-width:none]">
          {top.map((c) => (
            <button
              key={c.slug}
              type="button"
              aria-pressed={c === shelf}
              onClick={() => setOpen(c.slug)}
              className={cn("h-11 shrink-0 rounded-full px-5 transition-colors duration-300", c === shelf ? "bg-ink text-white" : "bg-card hover:bg-secondary")}
            >
              {pick(shortName(c))}
            </button>
          ))}
        </div>
      </div>
      <motion.div key={shelf.slug} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
        <ProductGrid products={own.slice(0, 4)}>
          {short && (
            <Link to={`/category/${shelf.slug}`} style={tileOf(categoryCut(shelf))} className={cn("group relative flex min-h-44 flex-col justify-between overflow-hidden rounded-xl bg-[var(--tile)] p-5 text-ink sm:p-7", own.length === 2 && "col-span-2 md:col-span-1 lg:col-span-2")}>
              <span className="text-xl leading-tight [font-stretch:116%] lg:text-2xl">{t(`See all ${pick(shelf.name).toLowerCase()}`, `সব ${pick(shelf.name)} দেখুন`)}</span>
              <span className="grid size-12 place-items-center rounded-full bg-ink text-xl text-white transition-transform duration-300 group-hover:translate-x-1">
                <Icon icon={ArrowRightIcon} />
              </span>
            </Link>
          )}
        </ProductGrid>
      </motion.div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-[0.95rem] text-muted-foreground">{t("Phones, audio, watches and accessories are samples. Names, photos and prices will be replaced before launch.", "ফোন, অডিও, ঘড়ি ও এক্সেসরিজ নমুনা পণ্য। লঞ্চের আগে নাম, ছবি ও দাম বদলে যাবে।")}</p>
        {!short && <Button asChild variant="outline">
          <Link to={`/category/${shelf.slug}`}>
            {t(`All ${pick(shelf.name).toLowerCase()}`, `সব ${pick(shelf.name)}`)}
            <Icon icon={ArrowRightIcon} />
          </Link>
        </Button>}
      </div>
    </Section>
  );
}

/** Fifty dots, one for each month. They fill once, in just over a second. */
function Promise50() {
  const { t, lang } = useT();
  const calm = useReducedMotion();
  const box = useRef(null);
  const seen = useInView(box, { once: true, amount: 0.4 }) || calm;
  const num = (v) => v.toLocaleString(lang === "bn" ? "bn-BD" : "en-US");
  const part = (value, color, title) => (
    <div>
      <p className="flex items-center gap-3">
        <span className="size-3 rounded-full" style={{ background: color }} />
        <span className="num text-[clamp(2.6rem,2rem+2vw,4rem)] leading-none">{num(value)}</span>
      </p>
      <p className="mt-1.5 text-lg">{title}</p>
    </div>
  );
  return (
    <section className="wrap pt-14 lg:pt-22">
      <div className="grid gap-9 rounded-xl bg-ink p-6 text-white sm:p-10 lg:grid-cols-[1fr_minmax(0,30rem)] lg:items-center lg:gap-16 lg:p-14">
        <div>
          <Words text={t("Fifty months of cover", "৫০ মাসের ভরসা")} className="h-section" />
          <div className="mt-6 flex flex-wrap gap-x-12 gap-y-5">
            {part(30, "#ffb31a", t("months guarantee", "মাস গ্যারান্টি"))}
            {part(20, "#5fd394", t("months warranty", "মাস ওয়ারেন্টি"))}
          </div>
          <p className="mt-6 max-w-[46ch] text-white/75">{t("On every MyPower battery. The written terms explain what each part covers.", "প্রতিটি মাই পাওয়ার ব্যাটারিতে। কোনটিতে কী কী পাওয়া যাবে তা লিখিত শর্তে আছে।")}</p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Button asChild size="lg" variant="accent">
              <Link to="/support">{t("Register a battery", "ব্যাটারি রেজিস্টার করুন")}</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/policy/warranty">{t("Read the terms", "শর্ত পড়ুন")}</Link>
            </Button>
          </div>
        </div>
        <div ref={box} role="img" aria-label={t("30 months guarantee plus 20 months warranty", "৩০ মাস গ্যারান্টি ও ২০ মাস ওয়ারেন্টি")} className="grid grid-cols-10 gap-2 sm:gap-3">
          {Array.from({ length: 50 }, (_, i) => (
            <span
              key={i}
              className="aspect-square rounded-full transition-[background-color,scale] duration-300 ease-out"
              style={{ background: seen ? (i < 30 ? "#ffb31a" : "#5fd394") : "rgb(255 255 255 / 0.12)", scale: seen ? 1 : 0.6, transitionDelay: `${i * 18}ms` }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function Help() {
  const { t } = useT();
  const settings = useStore((s) => s.settings);
  return (
    <section className="wrap pt-3">
      <div className="grid overflow-hidden rounded-xl bg-card md:grid-cols-[1fr_1.15fr]">
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-14">
          <Words text={t("Not sure which battery you need?", "কোন ব্যাটারি লাগবে বুঝতে পারছেন না?")} className="h-section" />
          <p className="mt-4 max-w-[44ch] text-lg text-muted-foreground">
            {t("Send us a photo of your controller label. We read the voltage and tell you what matches.", "কন্ট্রোলারের লেবেলের ছবি পাঠান। ভোল্টেজ দেখে আমরা জানিয়ে দেব কোনটি মিলবে।")}
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Button asChild size="lg" variant="whatsapp">
              <a href={waLink(settings.phone, t("Hello, which battery fits my easy-bike?", "আমার ইজি বাইকে কোন ব্যাটারি মানাবে?"))} target="_blank" rel="noreferrer" onClick={() => track("click_whatsapp", { placement: "home" })}>
                <Icon icon={faWhatsapp} />
                {t("Send a photo", "ছবি পাঠান")}
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={`tel:${settings.phone}`} onClick={() => track("click_to_call", { placement: "home" })}>
                {t("Call us", "কল করুন")}
              </a>
            </Button>
          </div>
        </div>
        <img
          src={easyBike.src}
          srcSet={easyBike.srcSet}
          sizes="(min-width: 768px) 55vw, 100vw"
          alt={t("An easy-bike driver with passengers", "যাত্রীসহ একজন ইজি বাইক চালক")}
          loading="lazy"
          decoding="async"
          className="h-64 w-full object-cover object-[50%_55%] max-md:order-first md:h-full md:max-h-[30rem]"
        />
      </div>
    </section>
  );
}

/** Brands with products in the shop. */
function BrandRow() {
  const { t } = useT();
  const { brands } = useCatalog();
  const products = useStore((s) => s.products).filter((p) => p.status === "published");
  const shown = brands.filter((b) => products.some((p) => p.brand === b.slug));
  return (
    <Section>
      <Head title={t("Brands", "ব্র্যান্ড")} to="/brands" link={t("See all brands", "সব ব্র্যান্ড")} />
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
        {shown.map((b) => (
          <li key={b.slug}>
            <Link to={`/brand/${b.slug}`} className="grid h-20 place-items-center rounded-xl bg-card text-xl tracking-[-0.02em] transition-colors duration-300 [font-stretch:118%] hover:bg-ink hover:text-white lg:h-24">
              {b.name}
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Recent() {
  const { t } = useT();
  const { recent, products } = useStore();
  const list = recent.map((id) => products.find((p) => p.id === id && p.status === "published")).filter(Boolean).slice(0, 4);
  if (list.length < 2) return null;
  return (
    <Section>
      <Head title={t("You looked at", "আপনি দেখেছেন")} />
      <ProductGrid products={list} />
    </Section>
  );
}

export default function Home() {
  useSeo();
  return (
    <>
      <Hero />
      <Services />
      <Categories />
      <Offers />
      <Fit />
      <Shelves />
      <Promise50 />
      <Help />
      <BrandRow />
      <Recent />
    </>
  );
}
