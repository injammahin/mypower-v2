import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { seedBrands, seedCategories, seedProducts } from "@/data/catalogue";
import { defaultSettings, seedBranches, seedCoupons, seedFaqs, seedPages } from "@/data/content";
import { attribution } from "@/lib/analytics";
import { taka, track, uid } from "@/lib/utils";
import { inside } from "./catalog";

/**
 * The whole demo "backend" lives here and is saved in the browser.
 * To connect the real API, replace the body of each action with a request to /api/v1.
 */

// Falls back to memory when the browser blocks localStorage (for example in a sandboxed preview).
const memory = {};
const safeStorage = {
  getItem: (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return memory[k] ?? null;
    }
  },
  setItem: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch (e) {
      memory[k] = v;
      if (e?.name === "QuotaExceededError") window.dispatchEvent(new Event("mypower:storage-full"));
    }
  },
  removeItem: (k) => {
    try {
      localStorage.removeItem(k);
    } catch {
      delete memory[k];
    }
  },
};

const now = () => new Date().toISOString();

/** Shop data. It is read-only in this version, so only the visitor's own things are saved. */
const shop = { categories: seedCategories, brands: seedBrands, coupons: seedCoupons, faqs: seedFaqs, branches: seedBranches, settings: defaultSettings, pages: seedPages };

const nextOrderNo = (orders, prefix) => {
  const last = Math.max(0, ...orders.map((o) => +o.no.split("-").at(-1) || 0));
  return `${prefix || "MP"}-${new Date().getFullYear()}-${String(last + 1).padStart(6, "0")}`;
};

// Stock ------------------------------------------------------------------------
// `variant.at` holds the units free to sell in each branch and `variant.stock` is their total.

const withStock = (v, at) => ({ ...v, at, stock: Object.values(at).reduce((n, x) => n + x, 0) });

/** Takes units from the preferred branch first, then from the others. Returns the variant and where the units came from. */
function takeStock(v, qty, prefer) {
  const at = { ...v.at };
  const from = {};
  let left = qty;
  for (const b of new Set([prefer, ...Object.keys(at)])) {
    const n = Math.min(at[b] ?? 0, left);
    if (n > 0) {
      at[b] -= n;
      from[b] = n;
      left -= n;
    }
  }
  return { variant: withStock(v, at), from, left };
}
const giveStock = (v, from) => withStock(v, Object.entries(from).reduce((at, [b, n]) => ({ ...at, [b]: (at[b] ?? 0) + n }), { ...v.at }));

const mapVariants = (products, fn) => products.map((p) => ({ ...p, variants: p.variants.map((v) => fn(v, p)) }));

/** Puts every item of an order back where it came from. */
const returnItems = (s, order) =>
  mapVariants(s.products, (v) => {
    const i = order.items.find((x) => x.vid === v.id);
    return i ? giveStock(v, i.from ?? { [order.branch ?? s.branches[0].id]: i.qty }) : v;
  });

// Coupons ----------------------------------------------------------------------

/** Why a coupon cannot be used right now, or null when it can. */
export function couponProblem(c, { lines, orders, categories }) {
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
  if (!c?.active || (c.end && c.end < today)) return "inactive";
  if (c.start && c.start > today) return "early";
  if (c.limit && orders.filter((o) => o.totals.coupon === c.code && o.status !== "cancelled").length >= c.limit) return "used";
  const base = couponBase(c, lines, categories);
  if (!base) return "category";
  if (base < c.minOrder) return "min";
  return null;
}
const couponBase = (c, lines, categories) =>
  lines
    .filter((l) => !c.categories?.length || c.categories.some((slug) => inside(categories, l.product, slug)))
    .reduce((n, l) => n + l.price * l.qty, 0);

/** Joins cart lines with live products and calculates every total. The order uses these same numbers. */
export function computeCart(s, { district, pickup = false } = {}) {
  const { cart, products, coupon, coupons, settings, categories, orders } = s;
  const lines = cart.flatMap((l) => {
    const product = products.find((p) => p.id === l.pid && p.status === "published");
    const variant = product?.variants.find((v) => v.id === l.vid);
    return variant ? [{ ...l, product, variant, price: variant.sale ?? variant.price }] : [];
  });
  const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
  const c = coupons.find((x) => x.code === coupon);
  let discount = 0;
  if (c && !couponProblem(c, { lines, orders, categories })) {
    const base = couponBase(c, lines, categories);
    discount = c.type === "percent" ? Math.round((base * c.value) / 100) : c.value;
    if (c.maxDiscount) discount = Math.min(discount, c.maxDiscount);
    discount = Math.min(discount, base);
  }
  const isBattery = (l) => inside(categories, l.product, "lithium-batteries");
  const hasBattery = lines.some(isBattery);
  const hasParcel = lines.some((l) => !isBattery(l));
  const batteryByPhone = !pickup && hasBattery && settings.feeBattery === "";
  const delivery = pickup
    ? 0
    : !district
      ? null
      : (hasParcel ? +(district === "Dhaka" ? settings.feeDhaka : settings.feeOutside) : 0) +
        (hasBattery && !batteryByPhone ? +settings.feeBattery : 0);
  const vatRate = +settings.vat || 0;
  const vat = Math.round(((subtotal - discount) * vatRate) / 100);
  const total = subtotal - discount + vat + (delivery ?? 0);
  return {
    lines,
    count: lines.reduce((n, l) => n + l.qty, 0),
    subtotal,
    discount,
    coupon: discount ? c.code : null,
    vat,
    vatRate,
    delivery,
    pickup,
    batteryByPhone,
    advance: hasBattery && +settings.batteryAdvance > 0 ? Math.min(+settings.batteryAdvance, total) : 0,
    total,
  };
}

export const useCart = (options) => computeCart(useStore(), options);

// Store ------------------------------------------------------------------------

export const useStore = create(
  persist(
    (set, get) => {
      const changeOrder = (s, no, patch) => s.orders.map((o) => (o.no === no ? { ...o, ...patch } : o));

      /** Moves an order to a new status and brings its stock back when it is cancelled or returned. */
      const moveOrder = (s, order, status, note, who) => {
        const back = ["cancelled", "returned"].includes(status);
        return {
          orders: changeOrder(s, order.no, { status, history: [...order.history, { status, at: now(), note, who }] }),
          ...(back
            ? {
                products: returnItems(s, order),
              }
            : {}),
        };
      };

      return {
        ...shop,
        products: seedProducts,
        orders: [],
        requests: [], // { kind: "enquiry" | "emi" | "warranty" | "claim", … }
        lang: "bn",
        cart: [],
        coupon: null,
        compare: [],
        wishlist: [],
        recent: [],
        searches: [],
        user: null,
        profiles: {}, // mobile -> { name, email, addresses, consent }
        consent: null, // "yes" or "no" to analytics cookies

        setLang: (lang) => set({ lang }),
        setConsent: (consent) => set({ consent }),

        // Cart ---------------------------------------------------------------
        addToCart: (product, variant, qty = 1) => {
          const line = get().cart.find((l) => l.vid === variant.id);
          const wanted = (line?.qty ?? 0) + qty;
          if (wanted > variant.stock) return false;
          set((s) => ({
            cart: line
              ? s.cart.map((l) => (l.vid === variant.id ? { ...l, qty: wanted } : l))
              : [...s.cart, { pid: product.id, vid: variant.id, qty }],
          }));
          track("add_to_cart", { item_id: variant.sku, quantity: qty, price: variant.sale ?? variant.price, currency: "BDT" });
          return true;
        },
        setQty: (vid, qty) => set((s) => ({ cart: s.cart.map((l) => (l.vid === vid ? { ...l, qty } : l)) })),
        removeFromCart: (vid) => {
          set((s) => ({ cart: s.cart.filter((l) => l.vid !== vid) }));
          track("remove_from_cart", { item_id: vid });
        },
        setCoupon: (coupon) => set({ coupon }),

        // Lists --------------------------------------------------------------
        toggleWish: (pid) =>
          set((s) => ({ wishlist: s.wishlist.includes(pid) ? s.wishlist.filter((x) => x !== pid) : [...s.wishlist, pid] })),
        /** Returns "added", "removed", "full" or "category". Only one category can be compared at a time. */
        toggleCompare: (pid) => {
          const { compare, products, settings } = get();
          if (compare.includes(pid)) {
            set({ compare: compare.filter((x) => x !== pid) });
            return "removed";
          }
          const cat = (id) => products.find((p) => p.id === id)?.category;
          if (compare.length && cat(compare[0]) !== cat(pid)) return "category";
          if (compare.length >= settings.maxCompare) return "full";
          set({ compare: [...compare, pid] });
          track("compare_products", { item_ids: [...compare, pid] });
          return "added";
        },
        clearCompare: () => set({ compare: [] }),
        viewed: (pid) => set((s) => ({ recent: [pid, ...s.recent.filter((x) => x !== pid)].slice(0, 8) })),
        searched: (q) =>
          set((s) => ({ searches: q ? [q, ...s.searches.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 6) : [] })),

        // Orders -------------------------------------------------------------
        /**
         * Checks price, coupon and stock again at the moment of ordering, using the live catalogue.
         * `key` belongs to one visit of the checkout, so a double click or a retry cannot make a second order.
         */
        placeOrder: ({ key, expected, customer, address, pickup, branch, payment, note }) => {
          const s = get();
          const done = key && s.orders.find((o) => o.key === key);
          if (done) return { order: done };
          const { lines, count: _count, ...totals } = computeCart(s, { district: address?.district, pickup });
          if (!lines.length) return { error: "empty" };
          const short = lines.find((l) => l.variant.stock < l.qty);
          if (short) return { error: "stock", name: short.product.name };
          if (totals.total !== expected) return { error: "price", total: totals.total };

          const from = {};
          const products = mapVariants(s.products, (v) => {
            const l = lines.find((x) => x.vid === v.id);
            if (!l) return v;
            const r = takeStock(v, l.qty, branch);
            from[v.id] = r.from;
            return r.variant;
          });
          const no = nextOrderNo(s.orders, s.settings.orderPrefix);
          const order = {
            no,
            key,
            createdAt: now(),
            customer,
            address: pickup ? null : address,
            fulfilment: pickup ? "pickup" : "delivery",
            note,
            status: "pending",
            // The provider's page is simulated. On the live site only the server may mark an online payment as paid.
            payment: {
              method: payment,
              status: payment === "online" ? "paid" : "unpaid",
              log: payment === "online" ? [{ at: now(), type: "received", amount: totals.total, method: "Online (simulated)", ref: `DEMO-${no}` }] : [],
            },
            branch: pickup ? branch : null,
            source: attribution(),
            totals,
            items: lines.map((l) => ({
              pid: l.product.id,
              vid: l.variant.id,
              sku: l.variant.sku,
              name: l.product.name,
              options: l.variant.options,
              art: l.product.art,
              category: l.product.category,
              brand: l.product.brand,
              price: l.price,
              qty: l.qty,
              from: from[l.vid],
            })),
            history: [{ status: "pending", at: now() }],
          };
          set({
            orders: [order, ...s.orders],
            cart: [],
            coupon: null,
            products,
          });
          track("purchase", {
            transaction_id: no,
            value: totals.total,
            currency: "BDT",
            items: order.items.map((i) => ({ item_id: i.sku, quantity: i.qty, price: i.price })),
          });
          return { order };
        },
        /** What a customer may do to their own order: cancel it before we confirm it, or ask to return it. */
        customerOrder: (no, status, note) => {
          const s = get();
          const order = s.orders.find((o) => o.no === no);
          const allowed =
            (status === "cancelled" && order?.status === "pending") ||
            (status === "return_requested" && ["delivered", "completed"].includes(order?.status));
          if (!allowed || !note?.trim()) return false;
          set(moveOrder(s, order, status, note.trim(), "Customer"));
          return true;
        },

        // Requests -----------------------------------------------------------
        addRequest: (kind, data) => {
          const last = Math.max(1000, ...get().requests.map((r) => +r.id.split("-")[1] || 0));
          const id = `${{ enquiry: "EN", emi: "EMI", warranty: "WR", claim: "CL" }[kind]}-${last + 1}`;
          set((s) => ({
            requests: [
              { id, kind, status: kind === "enquiry" ? "new" : "submitted", createdAt: now(), source: attribution(), channel: "Website", ...data },
              ...s.requests,
            ],
          }));
          track("generate_lead", { form_type: kind });
          return id;
        },
        // Account ------------------------------------------------------------
        signIn: (mobile, name) =>
          set((s) => {
            const old = s.profiles[mobile] ?? { name: "", email: "", addresses: [] };
            return { user: mobile, profiles: { ...s.profiles, [mobile]: { ...old, name: name || old.name } } };
          }),
        signOut: () => set({ user: null }),
        patchProfile: (patch) => set((s) => ({ profiles: { ...s.profiles, [s.user]: { ...s.profiles[s.user], ...patch } } })),

      };
    },
    {
      name: "mypower-v2",
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      // Prices and texts always come from the code. From the products, only the stock left is remembered.
      partialize: ({ lang, cart, coupon, compare, wishlist, recent, searches, user, profiles, consent, orders, requests, products }) => ({
        lang, cart, coupon, compare, wishlist, recent, searches, user, profiles, consent, orders, requests,
        stock: Object.fromEntries(products.flatMap((p) => p.variants.map((v) => [v.id, v.at]))),
      }),
      merge: (saved, current) => {
        const { stock = {}, ...rest } = saved ?? {};
        return { ...current, ...rest, products: mapVariants(current.products, (v) => (stock[v.id] ? withStock(v, stock[v.id]) : v)) };
      },
    },
  ),
);

// Two open tabs show the same shop: a change in one is read by the other.
if (typeof window !== "undefined")
  window.addEventListener("storage", (e) => {
    if (e.key === "mypower-v2" && e.newValue) useStore.persist.rehydrate();
  });
