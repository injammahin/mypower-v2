import { cutouts, photoByType, photos } from "@/data/photos";
import { cn } from "@/lib/utils";

/** Batteries are wide and low, so they get less padding than a phone. The cable runs off the bottom of its photo. */
const pad = { battery: "p-[7%]", cable: "p-[11%] pb-0 object-bottom", charger: "p-[8%]", powerbank: "p-[15%]", earbuds: "p-[13%]" };

/** The original photo of a product, in its own setting. Null when there is none that adds anything. */
export const scenePhoto = (art) => (art.photo || ["battery", "powerbank"].includes(art.type) ? null : (photos[art.img] ?? photos[photoByType[art.type]]));

/**
 * A product on the studio backdrop. Fills the `.tile` around it.
 * Order of choice: a photo uploaded in the admin, then the cut-out for this product, then one for its type.
 */
export function ProductArt({ art, alt = "", className, sizes = "(min-width: 1024px) 20rem, 46vw", ...props }) {
  const cut = cutouts[art.img] ?? cutouts[photoByType[art.type]] ?? cutouts.charger;
  return (
    <img
      src={art.photo ?? cut.src}
      srcSet={art.photo ? undefined : cut.srcSet}
      sizes={art.photo ? undefined : sizes}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={cn("size-full", art.photo ? "object-cover" : ["studio object-contain p-[12%]", pad[art.type]], className)}
      {...props}
    />
  );
}

/** The stage colour behind each kind of product. */
export const tileColor = { battery: "#ffc657", phone: "#cde3ea", headphones: "#f4bda6", earbuds: "#cfe0c4", watch: "#ddd9ea", charger: "#f3dfa8", powerbank: "#cfe0c4", cable: "#f4bda6", case: "#cde3ea" };
export const tileOf = (art) => ({ "--tile": tileColor[art?.type] ?? "#dfe6da" });
