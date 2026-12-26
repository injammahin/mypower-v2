import { ArrowRightIcon, RulerIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Battery3D } from "@/components/site/Battery3D";
import { Link } from "@/components/site/Go";
import { ProductArt, tileOf } from "@/components/site/ProductArt";
import { useShopActions } from "@/components/site/ProductCard";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { useT } from "@/lib/i18n";
import { scrollToY } from "@/lib/scroll";
import { cn, taka } from "@/lib/utils";
import { useStore } from "@/store";
import { useCatalog } from "@/store/catalog";

const priceOf = (p) => Math.min(...p.variants.map((v) => v.sale ?? v.price));
const ease = [0.22, 1, 0.36, 1];
const YAW = -0.5;
const PITCH = 0.34;
const LONGEST = 955;
/** All packs share one scale, so a longer battery also looks longer. */
const poseOf = (pack) => ({ yaw: YAW, pitch: PITCH, fitW: 0.86 * (0.4 + (0.6 * pack.len) / LONGEST), fitH: 0.62, y: 0.09 });

/** The shop window: choose a battery and buy it without leaving the first screen. */
export function Hero() {
  const { t, pick, lang } = useT();
  const calm = useReducedMotion();
  const { addToCart } = useShopActions();
  const { inside } = useCatalog();
  const products = useStore((s) => s.products).filter((p) => p.status === "published");
  const packs = products.filter((p) => p.pack);
  const [id, setId] = useState("p3");
  const product = packs.find((p) => p.id === id) ?? packs.at(-1);
  const battery = useRef(null);
  const stage = useRef(null);

  // The battery leans a little towards the pointer.
  useEffect(() => {
    if (calm || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const box = stage.current?.closest("section");
    const lean = (e) => battery.current?.set({ yaw: YAW + (e.clientX / window.innerWidth - 0.5) * 0.5, pitch: PITCH + (e.clientY / window.innerHeight - 0.5) * 0.16 });
    box?.addEventListener("pointermove", lean, { passive: true });
    return () => box?.removeEventListener("pointermove", lean);
  }, [calm]);

  if (!product) return null;
  const { pack } = product;
  const variant = product.variants[0];
  const n = (v) => v.toLocaleString(lang === "bn" ? "bn-BD" : "en-US");
  const rise = (i) => ({ initial: calm ? false : { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.55, delay: i * 0.07, ease } });
  const promos = [
    ["mobile-phones", { type: "phone", img: "phone-2" }, t("Phones", "ফোন")],
    ["audio", { type: "headphones", img: "headphones" }, t("Audio", "অডিও")],
  ]
    .map(([slug, art, name]) => ({ slug, art, name, own: products.filter((p) => inside(p, slug)) }))
    .filter((p) => p.own.length);

  return (
    <section className="wrap grid gap-3 pt-3 md:grid-cols-2 lg:grid-cols-[21.5rem_minmax(0,1fr)_13rem] lg:pt-4 xl:grid-cols-[26rem_minmax(0,1fr)_18rem]">
      <motion.div {...rise(0)} className="flex flex-col rounded-xl bg-ink p-5 text-white sm:p-7 lg:min-h-[min(36rem,calc(100svh-12rem))] xl:p-8">
        <h1 className="text-[clamp(1.75rem,1.35rem+1.1vw,2.45rem)] leading-[1.04] tracking-[-0.035em] [font-stretch:122%] [:lang(bn)_&]:leading-[1.28] [:lang(bn)_&]:tracking-normal [:lang(bn)_&]:[font-stretch:100%]">
          {t("Lithium power for your easy-bike", "আপনার ইজি বাইকের লিথিয়াম শক্তি")}
        </h1>
        <p className="mt-3 text-white/70">{pick(product.warranty)}</p>

        <div role="radiogroup" aria-label={t("Choose a battery", "ব্যাটারি বেছে নিন")} className="mt-5 grid gap-1.5 lg:mt-auto lg:pt-5">
          {packs.map((p) => {
            const on = p.id === product.id;
            return (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setId(p.id)}
                className={cn("relative flex h-12 items-center justify-between gap-3 rounded-full px-5 tabular-nums transition-colors duration-300", on ? "text-ink" : "bg-white/8 hover:bg-white/14")}
              >
                {on && <motion.span layoutId="hero-pack" transition={{ type: "spring", bounce: 0.15, duration: 0.45 }} className="absolute inset-0 rounded-full bg-white" />}
                <span className="relative whitespace-nowrap text-[1.0625rem]">
                  {p.pack.volts}V {p.pack.ah}Ah
                </span>
                <span className="num relative">{taka(priceOf(p))}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex gap-2">
          <Button size="lg" variant="accent" className="grow px-4" disabled={!variant.stock} onClick={() => addToCart(product, variant, 1, { from: stage.current })}>
            {t("Add to cart", "কার্টে যোগ করুন")}
          </Button>
          <Button asChild size="lg" variant="outline" className="px-6">
            <Link to={`/product/${product.slug}`}>{t("Details", "বিস্তারিত")}</Link>
          </Button>
        </div>
        <dl className="mt-5 grid grid-cols-[auto_auto_auto] justify-between gap-3 px-1">
          {[
            [t("Energy", "শক্তি"), `${n(+(pack.wh / 1000).toFixed(1))} kWh`],
            [t("Full charge", "ফুল চার্জ"), t(`${pack.hours.join("–")} hours`, `${pack.hours.map(n).join("–")} ঘণ্টা`)],
            [t("Weight", "ওজন"), t(`${pack.kg} kg`, `${n(pack.kg)} কেজি`)],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-white/65">{label}</dt>
              <dd className="whitespace-nowrap tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </motion.div>

      <motion.div {...rise(1)} ref={stage} className="relative h-60 overflow-hidden rounded-xl bg-[#ffc657] text-ink max-md:order-first sm:h-80 md:h-auto">
        {/* The capacity stands behind the battery like a sign. */}
        <div aria-hidden="true" className="absolute inset-x-0 top-[5%] grid justify-items-center overflow-hidden md:top-[9%]">
          <AnimatePresence initial={false}>
            <motion.span
              key={pack.ah + "-" + pack.volts}
              initial={{ y: "60%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-60%", opacity: 0 }}
              transition={{ duration: 0.45, ease }}
              className="num col-start-1 row-start-1 whitespace-nowrap text-[clamp(5.5rem,24vw,9rem)] leading-none tracking-[-0.06em] text-[#fff0c9] md:text-[clamp(6rem,12.5vw,12rem)]"
            >
              {pack.ah}
              <span className="text-[0.42em] tracking-[-0.03em]">Ah</span>
            </motion.span>
          </AnimatePresence>
        </div>
        <Battery3D
          ref={battery}
          pack={pack}
          art={product.art}
          calm={calm}
          start={poseOf(pack)}
          spin={1.5}
          label={pick(product.name)}
          className="absolute! inset-0"
          photoClass="top-[18%]"
        />
        <button
          type="button"
          onClick={() => scrollToY(document.getElementById("fit").getBoundingClientRect().top + window.scrollY - 90)}
          aria-label={t("Will it fit?", "মানাবে কি?")}
          className="absolute bottom-3 left-3 flex h-11 items-center gap-2 rounded-full bg-white/80 px-3 sm:px-5 transition-colors duration-300 hover:bg-white sm:bottom-5 sm:left-5"
        >
          <Icon icon={RulerIcon} className="text-lg" />
          <span className="max-sm:hidden">{t("Will it fit?", "মানাবে কি?")}</span>
        </button>
      </motion.div>

      <div className="grid grid-cols-2 gap-3 md:col-span-2 lg:col-span-1 lg:grid-cols-1">
        {promos.map(({ slug, art, name, own }, i) => (
          <motion.div key={slug} {...rise(2 + i)} className="min-h-48 md:min-h-56 lg:min-h-0">
            <Link to={`/category/${slug}`} style={tileOf(art)} className="group relative flex h-full flex-col overflow-hidden rounded-xl bg-[var(--tile)] p-5 text-ink xl:p-6">
              <span className="text-xl leading-tight tracking-[-0.02em] [font-stretch:116%] xl:text-2xl">{name}</span>
              <span className="tabular-nums">{t(`From ${taka(Math.min(...own.map(priceOf)))}`, `শুরু ${taka(Math.min(...own.map(priceOf)))}`)}</span>
              <span className="absolute inset-x-0 bottom-0 top-[34%]">
                <ProductArt art={art} loading="eager" sizes="18rem" className="p-3 pb-4 transition-transform duration-500 ease-out group-hover:scale-105" />
              </span>
              <span className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-white/80 transition-colors duration-300 group-hover:bg-white">
                <Icon icon={ArrowRightIcon} />
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
