/**
 * Every picture comes in two sizes: `name.webp` (large, for sharp screens) and `name-sm.webp` (small, for phones and thumbnails).
 * `pictures` maps a name to { src, srcSet }, and the browser picks the size it needs.
 */
const files = import.meta.glob("@/assets/**/*.webp", { eager: true, import: "default" });
const size = (big, small) => ({ big, small });
const widths = {
  cutouts: size(1600, 640),
  photos: size(1700, 800),
  scenes: size(1467, 667),
};

const pictures = (folder) => {
  const out = {};
  for (const [path, url] of Object.entries(files)) {
    const [, dir, name] = path.match(/([^/]+)\/([^/]+)\.webp$/);
    if (dir !== folder || name.endsWith("-sm")) continue;
    const small = files[path.replace(".webp", "-sm.webp")];
    const w = widths[folder];
    out[name] = { src: url, thumb: small ?? url, srcSet: small ? `${small} ${w.small}w, ${url} ${w.big}w` : undefined };
  }
  return out;
};

/** The products with the background removed, so every one sits in the same studio light. */
export const cutouts = pictures("cutouts");
/** The same products in their original setting. `art.img` in the catalogue picks one of these. */
export const photos = pictures("photos");
/** Dark lifestyle photos for the category cards and page headers. */
export const scenes = pictures("scenes");

export const easyBike = { ...photos["easy-bike"], srcSet: `${photos["easy-bike"].thumb} 1400w, ${photos["easy-bike"].src} 3000w` };

/** Used when a product has a type but no photo of its own. */
export const photoByType = {
  battery: "b64l",
  phone: "phone-1",
  headphones: "headphones",
  earbuds: "earbuds",
  watch: "watch-square",
  charger: "charger",
  powerbank: "powerbank",
  cable: "cable",
  case: "case",
};

/** These licences ask for a visible credit. The other stock photos are under the Unsplash licence, which does not. */
export const photoCredits = [
  {
    title: "Toto Rickshaw, Howrah",
    by: "Biswarup Ganguly",
    link: "https://commons.wikimedia.org/w/index.php?curid=33437871",
    license: "CC BY 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
  },
  {
    title: "Portable power bank",
    by: "androidPT.Oficial",
    link: "https://www.flickr.com/photos/123670378@N02/14110619209",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
  },
];

/** The picture for each seed category: a cut-out for small places and a dark scene for the large cards. */
export const categoryArt = {
  "lithium-batteries": { art: { type: "battery", img: "b64l" } },
  "mobile-phones": { art: { type: "phone", img: "phone-4" }, scene: "phones" },
  audio: { art: { type: "headphones", img: "headphones" }, scene: "audio" },
  smartwatches: { art: { type: "watch", img: "cat-watch" }, scene: "smartwatches" },
  accessories: { art: { type: "powerbank", img: "powerbank" }, scene: "accessories" },
  headphones: { art: { type: "headphones", img: "headphones" }, scene: "audio" },
  earbuds: { art: { type: "earbuds", img: "earbuds" } },
  chargers: { art: { type: "charger", img: "charger" } },
  "power-banks": { art: { type: "powerbank", img: "powerbank" }, scene: "accessories" },
  cables: { art: { type: "cable", img: "cable" } },
  cases: { art: { type: "case", img: "case" } },
};
