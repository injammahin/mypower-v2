import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { ChevronRightIcon, HeartIcon, HouseIcon, LayoutGridIcon, MenuIcon, PackageIcon, PhoneIcon, SearchIcon, ShoppingBagIcon, TagIcon } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Outlet, ScrollRestoration, useLocation, useNavigate } from "react-router-dom";
import { Toaster } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, SheetContent } from "@/components/ui/dialog";
import { Icon } from "@/components/ui/icon";
import { loadTrackers } from "@/lib/analytics";
import { useT } from "@/lib/i18n";
import { resetScroll, startScroll } from "@/lib/scroll";
import { cn, taka, track } from "@/lib/utils";
import { useCart, useStore } from "@/store";
import { categoryCut, shortName, useCatalog } from "@/store/catalog";
import { Assistant } from "./Assistant";
import { CartSheet } from "./CartSheet";
import { Link, NavLink } from "./Go";
import { Logo } from "./Logo";
import { ProductArt, tileOf } from "./ProductArt";
import { SearchDialog } from "./SearchDialog";

export const waLink = (phone, text = "") => `https://wa.me/88${phone.replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

function LangSwitch({ className }) {
  const { lang } = useT();
  const setLang = useStore((s) => s.setLang);
  const next = lang === "bn" ? "en" : "bn";
  return (
    <button type="button" lang={next} onClick={() => setLang(next)} className={cn("h-11 rounded-full px-3 text-[0.95rem] transition-colors hover:bg-ink/8", className)}>
      {next === "en" ? "English" : "বাংলা"}
    </button>
  );
}

/** Everything in the shop, one level deep, with a picture for each category. */
function Menu({ open, onOpenChange }) {
  const { t, pick } = useT();
  const { top, children } = useCatalog();
  const { settings, compare, wishlist } = useStore();
  const more = [
    ["/shop", t("All products", "সব পণ্য")],
    ["/offers", t("Offers", "অফার")],
    ["/brands", t("Brands", "ব্র্যান্ড")],
    ["/emi", t("EMI", "কিস্তি")],
    ["/track", t("Track order", "অর্ডার ট্র্যাক")],
    ["/support", t("Warranty & support", "ওয়ারেন্টি ও সাপোর্ট")],
    ["/compare", `${t("Compare", "তুলনা")}${compare.length ? ` (${compare.length})` : ""}`],
    ["/wishlist", `${t("Wishlist", "উইশলিস্ট")}${wishlist.length ? ` (${wishlist.length})` : ""}`],
    ["/branches", t("Branches", "শাখা")],
    ["/about", t("About MyPower", "আমাদের কথা")],
    ["/faq", t("FAQs", "সাধারণ প্রশ্ন")],
    ["/contact", t("Contact", "যোগাযোগ")],
  ];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        title={t("Categories", "ক্যাটাগরি")}
        className="outline-none"
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          e.currentTarget.focus();
        }}
      >
        <div className="grow overflow-y-auto px-3 pb-6">
          <nav aria-label={t("Shop", "শপ")}>
            {top.map((c) => (
              <div key={c.slug} className="border-b py-1.5 last:border-0">
                <Link to={`/category/${c.slug}`} className="flex items-center gap-4 rounded-lg p-2 text-lg transition-colors hover:bg-muted">
                  <span style={tileOf(categoryCut(c))} className="tile size-14 shrink-0 rounded-lg">
                    <ProductArt art={categoryCut(c)} sizes="4rem" className="p-1.5" />
                  </span>
                  <span className="grow">{pick(c.name)}</span>
                  <Icon icon={ChevronRightIcon} className="text-muted-foreground" />
                </Link>
                {children(c.slug).length > 0 && (
                  <div className="flex flex-wrap gap-x-5 pb-2 pl-20">
                    {children(c.slug).map((x) => (
                      <Link key={x.slug} to={`/category/${x.slug}`} className="py-1 text-muted-foreground hover:text-foreground hover:underline hover:underline-offset-4">
                        {pick(x.name)}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
          <nav aria-label={t("More", "আরও")} className="mt-3 grid grid-cols-2 gap-x-4 rounded-lg bg-muted p-4">
            {more.map(([to, label]) => (
              <Link key={to} to={to} className="py-1.5 hover:underline hover:underline-offset-4">
                {label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center justify-between border-t p-3 pl-5">
          <a href={`tel:${settings.phone}`} onClick={() => track("click_to_call", { placement: "menu" })} className="num flex items-center gap-2 text-lg">
            <Icon icon={PhoneIcon} />
            {settings.phone}
          </a>
          <LangSwitch />
        </div>
      </SheetContent>
    </Dialog>
  );
}

/** A small copy of the product flies to the cart button. */
function Flyer({ target }) {
  const [items, setItems] = useState([]);
  const calm = useReducedMotion();
  useEffect(() => {
    const fly = ({ detail: { src, box } }) => {
      const to = target.current?.getBoundingClientRect();
      if (calm || !src || !box || !to) return;
      setItems((s) => [...s, { id: Math.random(), src, box, to: { x: to.x + to.width / 2, y: to.y + to.height / 2 } }]);
    };
    window.addEventListener("mypower:added", fly);
    return () => window.removeEventListener("mypower:added", fly);
  }, [target, calm]);
  return items.map(({ id, src, box, to }) => {
    const size = Math.min(box.width, box.height, 280);
    const x = box.x + (box.width - size) / 2;
    const y = box.y + (box.height - size) / 2;
    return (
      <motion.img
        key={id}
        src={src}
        alt=""
        className="pointer-events-none fixed left-0 top-0 z-[65] object-contain"
        style={{ width: size, height: size }}
        initial={{ x, y, scale: 0.9, opacity: 1 }}
        animate={{ x: to.x - size / 2, y: [y, Math.min(y, to.y) - 60, to.y - size / 2], scale: [0.9, 0.55, 0.08], opacity: [1, 1, 0.4], rotate: 18 }}
        transition={{ duration: 0.65, ease: [0.5, 0, 0.2, 1] }}
        onAnimationComplete={() => setItems((s) => s.filter((i) => i.id !== id))}
      />
    );
  });
}

function Header({ openCart, openSearch, openMenu, cartButton }) {
  const { t, pick } = useT();
  const { top } = useCatalog();
  const cart = useCart();
  const { settings, wishlist } = useStore();
  const [away, setAway] = useState(false);
  const [added, setAdded] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setAway(false), [pathname]);

  // On phones the bar leaves on the way down and comes back on the way up. On larger screens it stays.
  useEffect(() => {
    let y = window.scrollY;
    const move = () => {
      const now = window.scrollY;
      if (Math.abs(now - y) < 8) return;
      setAway(now > y && now > 240);
      y = now;
    };
    window.addEventListener("scroll", move, { passive: true });
    return () => window.removeEventListener("scroll", move);
  }, []);
  useEffect(() => {
    let timer;
    const show = () => {
      setAway(false);
      clearTimeout(timer);
      timer = setTimeout(() => {
        setAdded(true);
        timer = setTimeout(() => setAdded(false), 2200);
      }, 600);
    };
    window.addEventListener("mypower:added", show);
    return () => {
      window.removeEventListener("mypower:added", show);
      clearTimeout(timer);
    };
  }, []);

  const placeholder = t("Search batteries, phones, chargers…", "ব্যাটারি, ফোন, চার্জার খুঁজুন…");
  const field = (className) => (
    <button
      type="button"
      onClick={openSearch}
      aria-label={t("Search products", "পণ্য খুঁজুন")}
      className={cn("h-12 min-w-0 grow items-center gap-3 rounded-full bg-muted pl-5 pr-1.5 text-left text-muted-foreground transition-shadow duration-300 hover:ring-1 hover:ring-input", className)}
    >
      <span className="grow truncate">{placeholder}</span>
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-marigold text-lg text-ink">
        <Icon icon={SearchIcon} />
      </span>
    </button>
  );
  const round = "relative grid size-11 shrink-0 place-items-center rounded-full text-[1.35rem] transition-colors hover:bg-muted";
  const tab = "flex h-10 shrink-0 items-center rounded-full px-4 transition-colors duration-300";
  return (
    <>
      <div className="no-print hidden bg-ink text-[0.95rem] text-white/80 lg:block">
        <div className="wrap flex h-10 items-center gap-7">
          <span className="mr-auto">{pick(settings.notice)}</span>
          <a href={`tel:${settings.phone}`} onClick={() => track("click_to_call", { placement: "header" })} className="flex items-center gap-2 tabular-nums transition-colors hover:text-marigold">
            <Icon icon={PhoneIcon} />
            {settings.phone}
          </a>
          <Link to="/track" className="transition-colors hover:text-marigold">
            {t("Track order", "অর্ডার ট্র্যাক")}
          </Link>
          <Link to="/support" className="transition-colors hover:text-marigold">
            {t("Support", "সাপোর্ট")}
          </Link>
          <LangSwitch className="-mr-3 h-8 hover:bg-white/15" />
        </div>
      </div>
      <header
        style={{ viewTransitionName: "site-header" }}
        onFocus={() => setAway(false)}
        className={cn("no-print sticky top-0 z-50 bg-card text-ink shadow-[0_1px_0_var(--border)] transition-transform duration-300 ease-out", away && "max-lg:-translate-y-full")}
      >
        <div className="wrap flex h-15 items-center gap-1 lg:h-19 lg:gap-3">
          <button type="button" onClick={openMenu} aria-label={t("Open menu", "মেনু খুলুন")} className={cn(round, "-ml-2 lg:hidden")}>
            <Icon icon={MenuIcon} />
          </button>
          <Link to="/" aria-label="MyPower Technology" className="mr-auto rounded-full lg:mr-6">
            <Logo />
          </Link>
          {field("hidden max-w-3xl lg:flex")}
          <LangSwitch className="lg:hidden" />
          <Link to="/wishlist" aria-label={t(`Wishlist, ${wishlist.length} items`, `উইশলিস্ট, ${wishlist.length}টি পণ্য`)} className={cn(round, "ml-auto max-lg:hidden")}>
            <Icon icon={HeartIcon} />
            {wishlist.length > 0 && <span className="absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-[#c93a15] px-1 text-xs tabular-nums leading-none text-white">{wishlist.length}</span>}
          </Link>
          <button
            ref={cartButton}
            type="button"
            onClick={openCart}
            aria-label={t(`Cart, ${cart.count} items`, `কার্ট, ${cart.count}টি পণ্য`)}
            className={cn("flex h-11 min-w-11 shrink-0 items-center justify-center gap-2.5 rounded-full px-3 text-[1.35rem] transition-colors duration-300 lg:h-12 lg:px-5", cart.count > 0 ? "bg-marigold hover:bg-[#ffc34d]" : "bg-muted hover:bg-secondary/70")}
          >
            <Icon icon={ShoppingBagIcon} />
            {added ? (
              <span role="status" className="whitespace-nowrap text-base duration-300 animate-in fade-in-0">
                {t("Added", "যোগ হয়েছে")}
              </span>
            ) : (
              <span className={cn("flex items-center gap-2.5 text-base tabular-nums", !cart.count && "max-lg:hidden")}>
                {cart.count > 0 && <span>{cart.count}</span>}
                <span className="hidden border-l border-ink/25 pl-2.5 first:border-0 first:pl-0 lg:block">{cart.count > 0 ? taka(cart.subtotal) : t("Cart", "কার্ট")}</span>
              </span>
            )}
          </button>
        </div>
        <div className="wrap flex pb-2.5 lg:hidden">{field("flex")}</div>
      </header>
      <div className="no-print hidden bg-card shadow-[0_1px_0_var(--border)] lg:block">
        <div className="wrap flex h-14 items-center gap-1">
          <button type="button" onClick={openMenu} className={cn(tab, "mr-3 gap-2.5 bg-ink px-5 text-white hover:bg-[#2b3f38]")}>
            <Icon icon={MenuIcon} />
            {t("All categories", "সব ক্যাটাগরি")}
          </button>
          <nav aria-label={t("Main", "প্রধান")} className="flex min-w-0 grow items-center gap-1">
            {top.map((c) => (
              <NavLink key={c.slug} to={`/category/${c.slug}`} className={({ isActive }) => cn(tab, isActive ? "bg-muted" : "hover:bg-muted")}>
                {pick(shortName(c))}
              </NavLink>
            ))}
            <NavLink to="/offers" className={({ isActive }) => cn(tab, "text-brand", isActive ? "bg-muted" : "hover:bg-muted")}>
              {t("Offers", "অফার")}
            </NavLink>
            <NavLink to="/brands" className={({ isActive }) => cn(tab, "ml-auto max-xl:hidden", isActive ? "bg-muted" : "hover:bg-muted")}>
              {t("Brands", "ব্র্যান্ড")}
            </NavLink>
            <NavLink to="/emi" className={({ isActive }) => cn(tab, "max-xl:hidden", isActive ? "bg-muted" : "hover:bg-muted")}>
              {t("EMI", "কিস্তি")}
            </NavLink>
            <NavLink to="/branches" className={({ isActive }) => cn(tab, "max-xl:hidden", isActive ? "bg-muted" : "hover:bg-muted")}>
              {t("Branches", "শাখা")}
            </NavLink>
          </nav>
        </div>
      </div>
    </>
  );
}

/** The five places people need most, under the thumb. Phones and small tablets only. */
function TabBar() {
  const { t } = useT();
  const saved = useStore((s) => s.wishlist.length);
  const items = [
    ["/", HouseIcon, t("Home", "হোম")],
    ["/shop", LayoutGridIcon, t("Shop", "শপ")],
    ["/offers", TagIcon, t("Offers", "অফার")],
    ["/wishlist", HeartIcon, t("Wishlist", "উইশলিস্ট")],
    ["/track", PackageIcon, t("Orders", "অর্ডার")],
  ];
  return (
    <nav aria-label={t("Quick links", "দ্রুত লিংক")} className="no-print fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 bg-card pb-[env(safe-area-inset-bottom)] text-ink shadow-[0_-1px_0_var(--border)] lg:hidden">
      {items.map(([to, icon, label]) => (
        <NavLink key={to} to={to} end className={({ isActive }) => cn("relative grid h-15 content-center justify-items-center gap-0.5 text-[0.8rem] leading-tight transition-colors", !isActive && "text-muted-foreground")}>
          {({ isActive }) => (
            <>
              <span className={cn("grid h-7 w-12 place-items-center rounded-full text-xl transition-colors duration-300", isActive && "bg-marigold")}>
                <Icon icon={icon} />
              </span>
              {label}
              {to === "/wishlist" && saved > 0 && <span className="absolute left-1/2 top-1 ml-2 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-[#c93a15] px-1 text-[0.7rem] leading-none text-white">{saved}</span>}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

/** Asks before any tracking script loads. Shows only when a tracking ID is set in src/data/content.js. */
function Consent() {
  const { t } = useT();
  const { settings, consent, setConsent } = useStore();
  const wanted = settings.ga4 || settings.pixel;
  useEffect(() => {
    if (wanted && consent === "yes") loadTrackers(settings);
  }, [wanted, consent, settings]);
  if (!wanted || consent) return null;
  return (
    <div role="region" aria-label={t("Cookies", "কুকি")} className="no-print fixed inset-x-3 bottom-3 z-[55] mx-auto grid max-w-2xl items-center gap-4 rounded-xl bg-card p-6 shadow-lg sm:grid-cols-[1fr_auto]">
      <p>
        {t("May we use cookies to count visits and measure our ads? The shop works either way.", "ভিজিট গণনা ও বিজ্ঞাপনের ফল দেখতে কুকি ব্যবহার করতে পারি? না চাইলেও শপ ঠিকমতো চলবে।")}{" "}
        <Link to="/policy/privacy" className="underline underline-offset-4">
          {t("Privacy policy", "গোপনীয়তা নীতি")}
        </Link>
      </p>
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => setConsent("no")}>
          {t("No", "না")}
        </Button>
        <Button onClick={() => setConsent("yes")}>{t("Allow", "অনুমতি দিন")}</Button>
      </div>
    </div>
  );
}

function Footer() {
  const { t, pick } = useT();
  const { settings, pages } = useStore();
  const { top } = useCatalog();
  const social = Object.entries(settings.social).filter(([, url]) => /^https:\/\//.test(url));
  const link = "block w-fit py-1 text-white/85 transition-colors hover:text-marigold";
  const lists = [
    [t("Shop", "কেনাকাটা"), [...top.map((c) => [`/category/${c.slug}`, pick(c.name)]), ["/offers", t("Offers", "অফার")], ["/brands", t("Brands", "ব্র্যান্ড")]]],
    [
      t("Help", "সহায়তা"),
      [
        ["/track", t("Track order", "অর্ডার ট্র্যাক")],
        ["/support", t("Warranty & support", "ওয়ারেন্টি ও সাপোর্ট")],
        ["/emi", t("EMI", "কিস্তি")],
        ["/faq", t("FAQs", "সাধারণ প্রশ্ন")],
        ["/contact", t("Contact", "যোগাযোগ")],
      ],
    ],
    [
      t("Company", "প্রতিষ্ঠান"),
      [["/about", t("About MyPower", "আমাদের কথা")], ["/branches", t("Branches", "শাখা")], ...pages.filter((p) => p.status !== "hidden").map((p) => [`/policy/${p.id}`, pick(p.title)]), ["/credits", t("Photo credits", "ছবির কৃতজ্ঞতা")]],
    ],
  ];
  return (
    <footer className="no-print mt-16 bg-ink pb-24 text-white lg:mt-26 lg:pb-8">
      <div className="wrap grid gap-x-10 gap-y-10 pt-12 sm:grid-cols-3 lg:grid-cols-[1.7fr_1fr_1fr_1fr] lg:pt-18">
        <div className="sm:col-span-3 lg:col-span-1">
          <a href={`tel:${settings.phone}`} onClick={() => track("click_to_call", { placement: "footer" })} className="num block w-fit text-[clamp(1.8rem,1.4rem+1.2vw,2.5rem)] leading-none transition-colors hover:text-marigold">
            {settings.phone}
          </a>
          <a href={`mailto:${settings.email}`} className="mt-5 block w-fit text-lg text-white/85 hover:text-marigold">
            {settings.email}
          </a>
          <address className="mt-2 max-w-[34ch] not-italic text-white/70">{pick(settings.address)}</address>
          {pick(settings.hours) && <p className="mt-2 text-white/70">{pick(settings.hours)}</p>}
          {social.length > 0 && (
            <p className="mt-6 flex flex-wrap gap-x-5 capitalize">
              {social.map(([k, url]) => (
                <a key={k} href={url} target="_blank" rel="noreferrer" className="hover:text-marigold">
                  {k}
                </a>
              ))}
            </p>
          )}
        </div>
        {lists.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <h2 className="mb-3 text-base font-normal tracking-normal text-white/60 [font-stretch:100%]">{title}</h2>
            {links.map(([to, label]) => (
              <Link key={to} to={to} className={link}>
                {label}
              </Link>
            ))}
          </nav>
        ))}
      </div>
      <div className="wrap mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-white/15 pt-6 text-white/65">
        <p>© {new Date().getFullYear()} MyPower Technology</p>
        <p>{[settings.payCod && t("Cash on delivery", "ক্যাশ অন ডেলিভারি"), settings.payOnline && t("Online payment", "অনলাইন পেমেন্ট"), settings.payEmi && t("EMI on request", "অনুরোধে কিস্তি")].filter(Boolean).join(", ")}</p>
      </div>
    </footer>
  );
}

export function Layout() {
  const { t, lang } = useT();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const phone = useStore((s) => s.settings.phone);
  const cartButton = useRef(null);
  const onProduct = pathname.startsWith("/product");
  // On phones the first screen of the home page stays clear of the round buttons.
  const [top, setTop] = useState(true);
  useEffect(() => {
    const look = () => setTop(window.scrollY < 140);
    look();
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, []);

  useEffect(startScroll, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useLayoutEffect(() => {
    resetScroll();
    setCartOpen(false);
    setSearchOpen(false);
    setMenuOpen(false);
  }, [pathname]);
  useEffect(() => {
    const key = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[90] rounded-full bg-ink p-4 text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main").focus();
        }}
      >
        {t("Skip to content", "মূল অংশে যান")}
      </a>
      <Header openCart={() => setCartOpen(true)} openSearch={() => setSearchOpen(true)} openMenu={() => setMenuOpen(true)} cartButton={cartButton} />
      <main id="main" tabIndex={-1} className="min-h-[70vh] outline-none">
        <Outlet />
      </main>
      <Footer />
      {!onProduct && !pathname.startsWith("/checkout") && <TabBar />}
      <Consent />
      <Flyer target={cartButton} />
      <Menu open={menuOpen} onOpenChange={setMenuOpen} />
      <CartSheet open={cartOpen} onOpenChange={setCartOpen} />
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} onGo={(to) => navigate(to, { viewTransition: true })} />
      <AnimatePresence>
        {!pathname.startsWith("/checkout") && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 0.4, duration: 0.4 }} className={cn("no-print fixed right-3 z-40 grid gap-2.5 transition-[visibility] sm:right-6 lg:bottom-6", pathname === "/" && top && "max-md:invisible", onProduct ? "bottom-4" : "bottom-[calc(4.6rem+env(safe-area-inset-bottom))]")}>
            {/* Product pages have a buy bar along the bottom, so the button sits above it. */}
            <Assistant raised={onProduct} />
            {!/^\/(product|compare)/.test(pathname) && (
              <a
                href={waLink(phone)}
                target="_blank"
                rel="noreferrer"
                onClick={() => track("click_whatsapp", { placement: "floating" })}
                aria-label={t("Chat on WhatsApp", "হোয়াটসঅ্যাপে কথা বলুন")}
                className="grid size-12 place-items-center rounded-full bg-[#137a43] text-2xl text-white shadow-[0_10px_30px_-8px_rgb(20_33_29/0.5)] transition-[scale] duration-500 hover:scale-110 sm:size-14"
              >
                <Icon icon={faWhatsapp} />
              </a>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <Toaster position="top-center" offset={96} mobileOffset={84} toastOptions={{ style: { fontFamily: "inherit", fontSize: "1rem", borderRadius: "999px", padding: "0.8rem 1.25rem", border: 0 } }} />
      <ScrollRestoration />
    </>
  );
}
