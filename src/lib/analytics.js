/**
 * Where a visitor came from. The first and the latest campaign are kept for 30 days and saved with orders and requests,
 * so the reports can show which campaign brought them. No personal data is stored here.
 */
const KEY = "mypower-source";
const MONTH = 30 * 864e5;

const read = () => {
  try {
    const x = JSON.parse(localStorage.getItem(KEY));
    return x && Date.now() - x.at < MONTH ? x : null;
  } catch {
    return null;
  }
};

export function captureCampaign() {
  const params = new URLSearchParams(window.location.search);
  const touch = Object.fromEntries(
    ["source", "medium", "campaign", "term", "content"].flatMap((k) => (params.get(`utm_${k}`) ? [[k, params.get(`utm_${k}`).slice(0, 80)]] : [])),
  );
  if (!Object.keys(touch).length) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), first: read()?.first ?? touch, last: touch }));
  } catch {
    // Blocked storage only means the campaign is not remembered.
  }
}

export const attribution = () => {
  const x = read();
  return x ? { first: x.first, last: x.last } : null;
};
export const sourceName = (x) => x?.source?.last?.source ?? "Direct";

/** Loads Google Analytics and Meta Pixel. Call it only after the visitor agreed. Each loads once. */
export function loadTrackers({ ga4, pixel }) {
  const add = (src) => document.head.append(Object.assign(document.createElement("script"), { async: true, src }));
  if (/^G-[A-Z0-9]+$/i.test(ga4) && !window.gtag) {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", ga4);
    add(`https://www.googletagmanager.com/gtag/js?id=${ga4}`);
  }
  if (/^\d{6,20}$/.test(pixel) && !window.fbq) {
    const q = (window.fbq = function fbq(...args) {
      q.callMethod ? q.callMethod(...args) : q.queue.push(args);
    });
    Object.assign(q, { push: q, loaded: true, version: "2.0", queue: [] });
    window._fbq = q;
    window.fbq("init", pixel);
    window.fbq("track", "PageView");
    add("https://connect.facebook.net/en_US/fbevents.js");
  }
}
