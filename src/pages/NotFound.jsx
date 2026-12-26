import { Link } from "@/components/site/Go";
import { Words } from "@/components/site/Motion";
import { Button } from "@/components/ui/button";
import { useSeo, useT } from "@/lib/i18n";

export default function NotFound() {
  const { t } = useT();
  useSeo("404", undefined, { noindex: true });
  return (
    <div className="wrap mt-3 grid min-h-[60svh] place-content-center justify-items-center gap-5 rounded-xl bg-marigold px-5 py-20 text-center text-ink lg:mt-4">
      <Words as="h1" now text={t("This page is unplugged", "এই পেজটি সংযুক্ত নেই")} className="h-section" />
      <p className="text-lg">{t("The link may be old, or the product was removed.", "লিংকটি পুরোনো হতে পারে, অথবা পণ্যটি সরানো হয়েছে।")}</p>
      <div className="mt-3 flex gap-3">
        <Button asChild size="lg">
          <Link to="/shop">{t("Shop all", "সব পণ্য")}</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link to="/">{t("Home", "হোম")}</Link>
        </Button>
      </div>
    </div>
  );
}

/** Shown when a page fails to load, for example right after a new version went online. */
export function Broken() {
  const { t } = useT();
  return (
    <div className="grid min-h-dvh place-content-center justify-items-center gap-5 bg-marigold p-8 text-center text-ink">
      <h1 className="h-section">{t("The page did not load", "পেজটি লোড হয়নি")}</h1>
      <Button size="lg" onClick={() => window.location.reload()}>
        {t("Load again", "আবার লোড করুন")}
      </Button>
    </div>
  );
}
