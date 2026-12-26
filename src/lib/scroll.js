import Lenis from "lenis";
import "lenis/dist/lenis.css";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let lenis = null;

/** Soft wheel scrolling. Touch scrolling stays native, and people who ask for less motion get none of this. */
export function startScroll() {
  if (calm() || lenis) return () => {};
  lenis = new Lenis({ lerp: 0.12, autoRaf: true });
  // An open dialog locks the page, so the wheel must not move it either.
  const watch = new MutationObserver(() => (document.body.hasAttribute("data-scroll-locked") ? lenis.stop() : lenis.start()));
  watch.observe(document.body, { attributes: true, attributeFilter: ["data-scroll-locked"] });
  return () => {
    watch.disconnect();
    lenis.destroy();
    lenis = null;
  };
}

/** Forgets any scroll still in motion. Call it when the page changes. */
export function resetScroll() {
  if (!lenis || document.body.hasAttribute("data-scroll-locked")) return;
  lenis.stop();
  lenis.start();
}

export function scrollToY(top) {
  if (lenis) lenis.scrollTo(top, { duration: 1.2 });
  else window.scrollTo({ top, behavior: calm() ? "instant" : "smooth" });
}
