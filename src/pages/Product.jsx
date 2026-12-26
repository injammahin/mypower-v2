import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { ArrowLeftRightIcon, HandCoinsIcon, HeartIcon, PhoneIcon, ShieldCheckIcon, TruckIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import NotFound from "./NotFound";
import { Battery3D } from "@/components/site/Battery3D";
import { QtyStepper } from "@/components/site/CartSheet";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { Link } from "@/components/site/Go";
import { waLink } from "@/components/site/Layout";
import { Reveal, Section, Words } from "@/components/site/Motion";
import { Crumbs } from "@/components/site/PageHead";
import { ProductArt, scenePhoto, tileOf } from "@/components/site/ProductArt";
import { OffBadge, ProductGrid, offOf, useShopActions } from "@/components/site/ProductCard";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Icon } from "@/components/ui/icon";
import { swatches } from "@/data/catalogue";
import { cutouts } from "@/data/photos";
import { useSeo, useT } from "@/lib/i18n";
import { cn, taka, track } from "@/lib/utils";
import { useStore } from "@/store";
import { useCatalog } from "@/store/catalog";

export default function ProductPage() {
  const { slug } = useParams();
  const product = useStore((s) => s.products.find((p) => p.slug === slug && p.status === "published"));
  return product ? <Detail key={product.id} product={product} /> : <NotFound />;
}

/** Pills under the picture that change what it shows. */
function Views({ id, options, value, onChange, className }) {
  return (
    <div role="group" className={cn("flex w-fit max-w-full gap-0.5 overflow-x-auto rounded-full bg-white/75 p-1 backdrop-blur-md [scrollbar-width:none]", className)}>
      {options.map(([key, label]) => (
        <button key={key} type="button" aria-pressed={key === value} onClick={() => onChange(key)} className="relative h-10 shrink-0 rounded-full px-4 sm:px-5">
          {key === value && <motion.span layoutId={id} transition={{ type: "spring", bounce: 0.2, duration: 0.6 }} className="absolute inset-0 rounded-full bg-ink" />}
          <span className={cn("relative transition-colors duration-300", key === value && "text-white")}>{label}</span>
        </button>
      ))}
    </div>
  );
}

const poses = {
  turn: { yaw: -0.5, pitch: 0.36, open: 0, xray: 0, charge: 0, dims: 0, fitW: 0.8, fitH: 0.74, y: -0.03 },
  open: { yaw: -0.62, pitch: 0.32, open: 1, xray: 0, charge: 0, dims: 0, fitW: 0.76, fitH: 0.8, y: -0.03 },
  size: { yaw: -0.5, pitch: 0.42, open: 0, xray: 0, charge: 0, dims: 1, fitW: 0.78, fitH: 0.7, y: -0.03 },
  charge: { yaw: -0.4, pitch: 0.28, open: 0, xray: 1, charge: 1, dims: 0, fitW: 0.8, fitH: 0.74, y: -0.03 },
};

/** The battery in 3D: turn it, open it, read its size, watch it charge. */
function BatteryStage({ product }) {
  const { t, pick } = useT();
  const calm = useReducedMotion();
  const { pack, art } = product;
  const [view, setView] = useState("turn");
  const battery = useRef(null);
  const tags = useRef({});
  const labels = { lid: t("Lid", "ঢাকনা"), bms: t("BMS board", "BMS বোর্ড"), cells: t(`${pack.cells} cells`, `${pack.cells.toLocaleString("bn-BD")}টি সেল`), len: `${pack.len} mm`, dep: "435 mm", hei: "255 mm" };
  const follow = (points, now) => {
    for (const [name, el] of Object.entries(tags.current)) {
      if (!el) continue;
      const [x, y] = points[name];
      el.style.transform = `translate(${x}px, ${y}px)`;
      el.style.opacity = Math.min(1, Math.max(0, ((["lid", "bms", "cells"].includes(name) ? now.open : now.dims) - 0.8) * 5));
    }
  };
  const choose = (v) => {
    setView(v);
    battery.current?.set(poses[v]);
  };
  const notes = {
    turn: t("Drag to turn it.", "টেনে ঘুরিয়ে দেখুন।"),
    open: t("Simplified illustration of the inside.", "ভেতরের সহজ করে আঁকা চিত্র।"),
    size: t("Outside size, approximate.", "বাইরের মাপ, আনুমানিক।"),
    charge: t(`About ${pack.hours.join("–")} hours on a 30A charger. Simplified illustration.`, `30A চার্জারে প্রায় ${pack.hours.map((h) => h.toLocaleString("bn-BD")).join("–")} ঘণ্টা। সহজ করে আঁকা চিত্র।`),
  };
  return (
    <div
      style={{ viewTransitionName: "product-art", background: view === "charge" ? "#0b1d2a" : "#ffc657" }}
      className="relative h-[23rem] overflow-hidden rounded-xl transition-[background-color] duration-500 sm:h-[32rem] lg:h-[min(40rem,calc(100svh-7.5rem))]"
    >
      <Battery3D
        ref={battery}
        pack={pack}
        art={art}
        drag
        calm={calm}
        start={poses.turn}
        onFrame={follow}
        label={t(`${pick(product.name)}, 3D view. Use the left and right arrow keys to turn it.`, `${pick(product.name)}, 3D দৃশ্য। বাম ও ডান অ্যারো কি দিয়ে ঘোরান।`)}
        className="absolute! inset-0"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {Object.entries(labels).map(([name, text]) => (
          <span key={name} ref={(el) => (tags.current[name] = el)} className="absolute left-0 top-0 opacity-0">
            <span className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-ink px-3.5 py-1.5 text-[0.95rem] leading-tight tabular-nums text-white">{text}</span>
          </span>
        ))}
      </div>
      <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center gap-x-5 gap-y-2 sm:inset-x-6 sm:bottom-6">
        <Views
          id="battery-view"
          value={view}
          onChange={choose}
          options={[
            ["turn", t("Outside", "বাইরে")],
            ["open", t("Inside", "ভেতরে")],
            ["size", t("Size", "মাপ")],
            ["charge", t("Charging", "চার্জ")],
          ]}
        />
        <p className={cn("text-[0.95rem] transition-colors duration-700", view === "charge" ? "text-white" : "text-ink")}>{notes[view]}</p>
      </div>
    </div>
  );
}

function PhotoStage({ product }) {
  const { t, pick } = useT();
  const { art } = product;
  const scene = scenePhoto(art);
  const [view, setView] = useState("main");
  const layer = "absolute inset-0 transition-[opacity,scale] duration-500 ease-out";
  return (
    <div>
      <div style={{ ...tileOf(art), viewTransitionName: "product-art" }} className="relative h-[23rem] overflow-hidden rounded-xl bg-[var(--tile)] sm:h-[32rem] lg:h-[min(40rem,calc(100svh-7.5rem))]">
        <div className={cn(layer, "bottom-16 top-4", view === "scene" && "scale-95 opacity-0")}>
          <ProductArt
            art={art}
            alt={pick(product.name)}
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1024px) 56rem, 92vw"
            className={cn("p-[4%] transition-transform duration-500 ease-out [transform-origin:50%_35%]", view === "close" && "scale-[2]")}
          />
        </div>
        {scene && (
          <img src={scene.src} srcSet={scene.srcSet} sizes="(min-width: 1024px) 56rem, 92vw" alt="" className={cn(layer, "size-full object-cover", view !== "scene" && "scale-110 opacity-0")} />
        )}
        <Views
          id="photo-view"
          value={view}
          onChange={setView}
          className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6"
          options={[["main", t("Product", "পণ্য")], ["close", t("Close-up", "কাছ থেকে")], scene && ["scene", t("In use", "ব্যবহারে")]].filter(Boolean)}
        />
      </div>
      {product.sample && (
        <p className="mt-4 px-2 text-[0.95rem] text-muted-foreground">
          {t("Sample item with a stock photo. The real product, its brand and its colour will look different.", "এটি নমুনা পণ্যের স্টক ছবি। আসল পণ্য, ব্র্যান্ড ও রঙ দেখতে ভিন্ন হবে।")}
        </p>
      )}
    </div>
  );
}

/** The four numbers people compare first. Batteries only. */
function Numbers({ pack }) {
  const { t } = useT();
  const items = [
    [(pack.wh / 1000).toFixed(1), "kWh", t("Energy", "মোট শক্তি")],
    [pack.ah, "Ah", t("Capacity", "ক্যাপাসিটি")],
    [pack.hours.join("–"), "h", t("Full charge at 30A", "30A চার্জারে ফুল চার্জ")],
    [pack.kg, "kg", t("Weight", "ওজন")],
  ];
  return (
    <section className="wrap pt-3">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-7 rounded-xl bg-ink p-6 text-white sm:p-10 lg:grid-cols-4">
        {items.map(([value, unit, label], i) => (
          <Reveal key={label} delay={i * 0.08} className="flex flex-col-reverse justify-end gap-1">
            <dt className="text-white/70">{label}</dt>
            <dd className="num text-[clamp(2.2rem,1.7rem+1.8vw,3.5rem)] leading-none">
              {value}
              <span className="ml-1.5 text-[0.4em] tracking-normal text-marigold">{unit}</span>
            </dd>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}

function Detail({ product }) {
  const { t, pick } = useT();
  const navigate = useNavigate();
  const { addToCart, toggleCompare } = useShopActions();
  const { products, wishlist, compare, recent, settings, toggleWish, viewed } = useStore();
  const catalog = useCatalog();
  const first = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
  const [vid, setVid] = useState(first.id);
  const [qty, setQty] = useState(1);
  const variant = product.variants.find((v) => v.id === vid) ?? first;
  const category = catalog.category(product.category);
  const child = catalog.category(product.extra?.[0]);
  const brand = catalog.brand(product.brand);
  const colors = [...new Set(product.variants.map((v) => v.options.color).filter(Boolean))];
  const storages = product.variants.filter((v) => v.options.storage && v.options.color === variant.options.color);
  const wished = wishlist.includes(product.id);
  const compared = compare.includes(product.id);
  const price = variant.sale ?? variant.price;
  const rows = catalog.specs(product.category).filter((d) => product.specs[d.key]);

  useSeo(pick(product.name), pick(product.short), {
    image: cutouts[product.art.img]?.src,
    // Search engines get price data only for real products. Sample items have none to give.
    data: product.sample
      ? undefined
      : {
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name.en,
          description: product.short.en,
          sku: variant.sku,
          brand: { "@type": "Brand", name: brand?.name },
          offers: product.variants.map((v) => ({
            "@type": "Offer",
            sku: v.sku,
            price: v.sale ?? v.price,
            priceCurrency: "BDT",
            availability: `https://schema.org/${v.stock ? "InStock" : "OutOfStock"}`,
          })),
        },
    noindex: !!product.sample,
  });
  useEffect(() => {
    viewed(product.id);
    track("view_item", { item_id: product.id, item_name: product.name.en, category: product.category, price, currency: "BDT" });
  }, [product.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const picture = useRef(null);
  const buy = useRef(null);
  const [bar, setBar] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setBar(!e.isIntersecting && (e.boundingClientRect.top < 0 || window.innerWidth < 1024)));
    io.observe(buy.current);
    return () => io.disconnect();
  }, []);

  const choose = (v) => {
    setVid(v.id);
    setQty(1);
  };
  const pickColor = (color) => {
    const same = product.variants.filter((v) => v.options.color === color);
    choose(same.find((v) => v.options.storage === variant.options.storage && v.stock) ?? same.find((v) => v.stock) ?? same[0]);
  };
  const add = (from) => addToCart(product, variant, qty, { from });
  const buyNow = () => {
    if (addToCart(product, variant, qty, { quiet: true })) navigate("/checkout", { viewTransition: true });
  };
  // The same category first, then other picks up to four.
  const others = products.filter((p) => p.id !== product.id && p.status === "published");
  const related = [
    ...others.filter((p) => p.category === product.category),
    ...others.filter((p) => p.category !== product.category && !p.pack && p.featured),
  ].slice(0, 4);
  const seen = recent
    .filter((id) => id !== product.id && !related.some((p) => p.id === id))
    .map((id) => products.find((p) => p.id === id && p.status === "published"))
    .filter(Boolean)
    .slice(0, 4);
  const stock =
    variant.stock === 0
      ? t("Out of stock", "স্টক শেষ")
      : variant.stock <= settings.lowStock
        ? t(`Only ${variant.stock} left`, `মাত্র ${variant.stock}টি আছে`)
        : t("In stock", "স্টকে আছে");
  const delivery =
    product.pack && settings.feeBattery === ""
      ? t("We confirm battery delivery and its charge by phone.", "ব্যাটারি ডেলিভারি ও চার্জ আমরা ফোনে নিশ্চিত করি।")
      : product.pack
        ? t(`Battery delivery ${taka(settings.feeBattery)}`, `ব্যাটারি ডেলিভারি ${taka(settings.feeBattery)}`)
        : t(`Delivery ${taka(settings.feeDhaka)} in Dhaka, ${taka(settings.feeOutside)} elsewhere`, `ডেলিভারি ঢাকায় ${taka(settings.feeDhaka)}, ঢাকার বাইরে ${taka(settings.feeOutside)}`);
  const round = "grid size-11 place-items-center rounded-full text-xl transition-colors hover:bg-ink/8";

  return (
    <>
      <div className="wrap py-3 lg:py-5">
        <Crumbs items={[category && [pick(category.name), `/category/${category.slug}`], child?.parent && [pick(child.name), `/category/${child.slug}`], [pick(product.name)]]} />
      </div>
      <div className="wrap grid gap-3 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div ref={picture} className="min-w-0 lg:sticky lg:top-23 lg:self-start">
          {product.pack ? <BatteryStage product={product} /> : <PhotoStage product={product} />}
        </div>
        <div className="rounded-xl bg-card p-5 sm:p-8 xl:p-10">
          {brand && (
            <Link to={`/brand/${brand.slug}`} className="text-muted-foreground hover:text-foreground hover:underline hover:underline-offset-4">
              {brand.name}
            </Link>
          )}
          <h1 className="mt-1.5 text-[clamp(1.6rem,1.3rem+1.1vw,2.3rem)] leading-[1.08] tracking-[-0.03em] [:lang(bn)_&]:leading-[1.3] [:lang(bn)_&]:tracking-normal">{pick(product.name)}</h1>
          <p className="mt-2.5 text-muted-foreground">{pick(product.short)}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="num text-[2.1rem] leading-tight lg:text-[2.6rem]">{taka(price)}</span>
            {variant.sale != null && <s className="text-lg tabular-nums text-muted-foreground">{taka(variant.price)}</s>}
            <OffBadge off={offOf(variant)} />
            <button type="button" aria-pressed={compared} aria-label={compared ? t("In compare", "তুলনায় আছে") : t("Compare", "তুলনা করুন")} onClick={() => toggleCompare(product)} className={cn(round, "ml-auto", compared && "bg-ink text-white hover:bg-ink")}>
              <Icon icon={ArrowLeftRightIcon} />
            </button>
            <button type="button" aria-pressed={wished} aria-label={t("Save to wishlist", "উইশলিস্টে রাখুন")} onClick={() => toggleWish(product.id)} className={round}>
              <Icon icon={HeartIcon} className={cn("transition-[scale] duration-300", wished && "scale-110 fill-[#c93a15] text-[#c93a15]")} />
            </button>
          </div>
          <p className={cn("mt-1", variant.stock ? "text-success" : "text-destructive")}>{stock}</p>

          {colors.length > 0 && (
            <div className="mt-7">
              <p className="mb-2.5">
                {t("Colour", "রঙ")}: <span className="text-muted-foreground">{t(variant.options.color, swatches[variant.options.color].bn)}</span>
              </p>
              <div className="flex gap-3">
                {colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={c === variant.options.color}
                    aria-label={t(c, swatches[c].bn)}
                    onClick={() => pickColor(c)}
                    className={cn("size-11 rounded-full border-4 border-card ring-1 ring-input transition-[scale] duration-300 active:scale-90", c === variant.options.color && "ring-2 ring-ink")}
                    style={{ background: swatches[c].hex }}
                  />
                ))}
              </div>
            </div>
          )}
          {storages.length > 0 && (
            <div className="mt-6">
              <p className="mb-2.5">{t("RAM / storage", "র‍্যাম / স্টোরেজ")}</p>
              <div className="grid grid-cols-2 gap-2.5">
                {storages.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    aria-pressed={v.id === vid}
                    onClick={() => choose(v)}
                    className={cn("rounded-lg border border-input px-5 py-3 text-left transition-colors duration-300 hover:border-ink", v.id === vid && "border-ink bg-ink text-white", !v.stock && "opacity-55")}
                  >
                    <span className="block">{v.options.storage}</span>
                    <span className="text-[0.95rem] tabular-nums opacity-75">{v.stock ? taka(v.sale ?? v.price) : t("Out of stock", "স্টক শেষ")}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={buy} className="mt-6 grid gap-2.5">
            <div className="flex gap-3">
              <QtyStepper value={qty} max={Math.max(1, variant.stock)} onChange={setQty} className="shrink-0 [&_button]:size-14 [&_button]:w-11" />
              <Button size="lg" variant="accent" className="grow px-3" disabled={!variant.stock} onClick={() => add(picture.current)}>
                {t("Add to cart", "কার্টে যোগ করুন")}
              </Button>
            </div>
            <Button size="lg" disabled={!variant.stock} onClick={buyNow}>
              {t("Buy now", "এখনই কিনুন")}
            </Button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-1">
            <a href={waLink(settings.phone, `${product.name.en} (${variant.sku})`)} target="_blank" rel="noreferrer" className="flex h-11 items-center gap-2 rounded-full px-2 transition-colors hover:bg-ink/8" onClick={() => track("click_whatsapp", { placement: "product" })}>
              <Icon icon={faWhatsapp} className="text-xl text-[#137a43]" />
              WhatsApp
            </a>
            <a href={`tel:${settings.phone}`} className="flex h-11 items-center gap-2 rounded-full px-2 transition-colors hover:bg-ink/8" onClick={() => track("click_to_call", { placement: "product" })}>
              <Icon icon={PhoneIcon} />
              {t("Call", "কল")}
            </a>
            <Dialog>
              <DialogTrigger className="h-11 rounded-full px-2 transition-colors hover:bg-ink/8">{t("Ask", "প্রশ্ন করুন")}</DialogTrigger>
              <DialogContent title={t("Ask about this product", "পণ্যটি সম্পর্কে জানুন")}>
                <EnquiryForm product={product} />
              </DialogContent>
            </Dialog>
          </div>

          <ul className="mt-5 grid gap-3 border-t pt-6">
            {[
              [ShieldCheckIcon, pick(product.warranty)],
              [TruckIcon, delivery],
              settings.payEmi && [
                HandCoinsIcon,
                <Link key="emi" to={`/emi?product=${product.id}`} className="underline decoration-input underline-offset-4 hover:decoration-ink">
                  {t("Ask about EMI for this product", "এই পণ্যের কিস্তি সম্পর্কে জানুন")}
                </Link>,
              ],
            ]
              .filter(Boolean)
              .map(([icon, text], i) => (
                <li key={i} className="flex gap-3">
                  <Icon icon={icon} className="mt-0.5 text-xl text-brand" />
                  <span>{text}</span>
                </li>
              ))}
          </ul>
          <Accordion type="single" collapsible className="mt-6 border-t">
            <AccordionItem value="about" title={t("Description", "বিবরণ")}>
              {pick(product.description)}
            </AccordionItem>
            <AccordionItem value="warranty" title={t("Warranty & returns", "ওয়ারেন্টি ও রিটার্ন")}>
              <p>{pick(product.warranty)}</p>
              <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-foreground">
                {[
                  ["/policy/warranty", t("Warranty terms", "ওয়ারেন্টির শর্ত")],
                  ["/policy/returns", t("Returns & refunds", "রিটার্ন ও রিফান্ড")],
                  ["/support", t("Register a product", "পণ্য রেজিস্টার করুন")],
                ].map(([to, l]) => (
                  <Link key={to} to={to} className="underline decoration-input underline-offset-4 hover:decoration-ink">
                    {l}
                  </Link>
                ))}
              </p>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      {product.pack && <Numbers pack={product.pack} />}

      <Section className="grid gap-5 lg:grid-cols-[1fr_2.6fr] lg:gap-12">
        <div>
          <Words text={t("Specifications", "স্পেসিফিকেশন")} className="h-section" />
          <p className="mt-3 text-muted-foreground">SKU {variant.sku}</p>
        </div>
        <dl className="rounded-xl bg-card px-5 py-2 sm:px-8">
          {rows.map((d) => (
            <div key={d.key} className="grid gap-x-8 border-b py-3.5 last:border-0 sm:grid-cols-[1fr_1.3fr]">
              <dt className="text-muted-foreground">{pick(d.label)}</dt>
              <dd>{pick(product.specs[d.key])}</dd>
            </div>
          ))}
        </dl>
      </Section>
      {related.length > 0 && (
        <Section>
          <Words text={t("You may also like", "আরও দেখতে পারেন")} className="h-section mb-5 lg:mb-7" />
          <ProductGrid products={related} />
        </Section>
      )}
      {seen.length > 1 && (
        <Section>
          <Words text={t("You looked at", "আপনি দেখেছেন")} className="h-section mb-5 lg:mb-7" />
          <ProductGrid products={seen} />
        </Section>
      )}

      {/* Appears when the main buttons are out of sight. On phones that is also the case before scrolling. */}
      <div
        inert={!bar}
        className={cn("no-print fixed inset-x-2 bottom-2 z-40 mx-auto max-w-3xl rounded-full bg-ink p-2 text-white shadow-[0_20px_50px_-15px_rgb(20_33_29/0.7)] transition-transform duration-400 ease-out sm:bottom-5", !bar && "translate-y-[150%]")}
      >
        <div className="flex items-center gap-3">
          <span style={tileOf(product.art)} className="tile size-12 shrink-0 rounded-full">
            <ProductArt art={product.art} sizes="4rem" className="p-1.5" />
          </span>
          <span className="mr-auto min-w-0">
            <span className="hidden truncate sm:block">{pick(product.name)}</span>
            <span className="num sm:text-white/70">{taka(price * qty)}</span>
          </span>
          <Button variant="outline" className="max-sm:hidden" disabled={!variant.stock} onClick={buyNow}>
            {t("Buy now", "এখনই কিনুন")}
          </Button>
          <Button variant="accent" disabled={!variant.stock} onClick={(e) => add(e.currentTarget)}>
            {t("Add to cart", "কার্টে যোগ করুন")}
          </Button>
        </div>
      </div>
    </>
  );
}
