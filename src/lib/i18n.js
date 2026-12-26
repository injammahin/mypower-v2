import { useCallback, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useStore } from "@/store";

/** t("English", "বাংলা") returns the string for the active language. */
export function useT() {
  const lang = useStore((s) => s.lang);
  const t = useCallback((en, bn) => (lang === "bn" ? (bn ?? en) : en), [lang]);
  /** Reads a value that is either a plain string or { en, bn }. */
  const pick = useCallback((v) => (v && typeof v === "object" ? (v[lang] ?? v.en) : v), [lang]);
  return { t, pick, lang };
}

const SITE = import.meta.env.VITE_SITE_URL || window.location.origin;
const about = {
  en: "MyPower Technology: LiFePO₄ lithium batteries for easy-bikes, plus phones, audio, wearables and accessories in Bangladesh.",
  bn: "মাই পাওয়ার টেকনোলজি: ইজি বাইকের LiFePO₄ লিথিয়াম ব্যাটারি, মোবাইল ফোন, অডিও, স্মার্টওয়াচ ও এক্সেসরিজ।",
};
const tag = (selector, make, value) => {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(make[0]);
    document.head.append(el);
  }
  for (const [k, v] of Object.entries({ ...make[1], ...value })) el.setAttribute(k, v);
};

/**
 * Title, description, canonical link, share picture and structured data of a page.
 */
export function useSeo(title, description, { image, data, noindex = false } = {}) {
  const { pathname } = useLocation();
  const { lang } = useT();
  const heading = title ? `${title} | MyPower Technology` : "MyPower Technology";
  const text = description || about[lang];
  const json = data ? JSON.stringify(data) : "";
  useEffect(() => {
    const url = SITE + pathname;
    document.title = heading;
    tag('meta[name="description"]', ["meta", { name: "description" }], { content: text });
    tag('meta[name="robots"]', ["meta", { name: "robots" }], { content: noindex ? "noindex" : "index, follow" });
    tag('link[rel="canonical"]', ["link", { rel: "canonical" }], { href: url });
    for (const [k, v] of Object.entries({ title: heading, description: text, url, type: "website", image: image ? new URL(image, SITE).href : `${SITE}/share.jpg` }))
      tag(`meta[property="og:${k}"]`, ["meta", { property: `og:${k}` }], { content: v });
    if (!json) return;
    const script = Object.assign(document.createElement("script"), { type: "application/ld+json", textContent: json });
    document.head.append(script);
    return () => script.remove();
  }, [pathname, heading, text, image, json, noindex]);
}
