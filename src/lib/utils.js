import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs) => twMerge(clsx(inputs));

/** ৳2,20,000: Bangladeshi digit grouping, as printed on the leaflets. */
export const taka = (n) => "৳" + Math.round(n).toLocaleString("en-IN");

export const uid = () => Math.random().toString(36).slice(2, 10);

/** Turns +8801…, 8801… or 01… into 01XXXXXXXXX, or returns null. */
export function normalizeMobile(value = "") {
  const bn = "০১২৩৪৫৬৭৮৯";
  const digits = value
    .replace(/[০-৯]/g, (d) => bn.indexOf(d))
    .replace(/\D/g, "")
    .replace(/^(00)?88/, "");
  return /^01[3-9]\d{8}$/.test(digits) ? digits : null;
}

export const formatDate = (iso, lang = "en") =>
  new Date(iso).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  });

export const formatDateTime = (iso, lang = "en") =>
  new Date(iso).toLocaleString(lang === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Dhaka",
  });

const pixelNames = {
  view_item: "ViewContent",
  add_to_cart: "AddToCart",
  begin_checkout: "InitiateCheckout",
  add_payment_info: "AddPaymentInfo",
  purchase: "Purchase",
  generate_lead: "Lead",
  search: "Search",
};
/** Sends the SRS event names to window.dataLayer, and to GA4 and Meta Pixel when those are loaded. Never pass personal data. */
export function track(event, params = {}) {
  window.dataLayer = window.dataLayer || [];
  if (window.gtag) window.gtag("event", event, params);
  else window.dataLayer.push({ event, ...params });
  if (window.fbq && pixelNames[event]) window.fbq("track", pixelNames[event], { value: params.value ?? params.price, currency: params.currency });
}

export function downloadCsv(filename, rows) {
  if (!rows.length) return;
  const cell = (v) => {
    const s = String(v ?? "");
    return `"${(/^[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`;
  };
  const csv = [Object.keys(rows[0]), ...rows.map((r) => Object.values(r))].map((r) => r.map(cell).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" }));
  Object.assign(document.createElement("a"), { href: url, download: filename }).click();
  URL.revokeObjectURL(url);
}

/** Reads a picked photo, makes it at most `max` pixels wide or high, and returns it as a WebP data URL. */
export const readPhoto = (file, max = 1200) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = Object.assign(document.createElement("canvas"), { width: Math.round(img.width * k), height: Math.round(img.height * k) });
      const ctx = c.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL("image/webp", 0.85));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });

export const slugify = (s = "") =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** The calendar day in Bangladesh, as 2026-12-31. */
export const dayKey = (d = new Date()) => new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
