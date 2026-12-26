import { Fragment } from "react";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Link } from "./Go";
import { Words } from "./Motion";
import { ProductArt, tileOf } from "./ProductArt";

/** items: [[label, to?], …] */
export function Crumbs({ items }) {
  const { t } = useT();
  const list = [[t("Home", "হোম"), "/"], ...items.filter(Boolean)];
  return (
    <nav aria-label={t("You are here", "আপনি এখানে")} className="flex gap-x-2 overflow-hidden whitespace-nowrap text-[0.95rem]">
      {list.map(([label, to], i) => (
        <Fragment key={label}>
          {i > 0 && (
            <span aria-hidden="true" className="opacity-50">
              /
            </span>
          )}
          {to && i < list.length - 1 ? (
            <Link to={to} className="opacity-75 hover:opacity-100 hover:underline hover:underline-offset-4">
              {label}
            </Link>
          ) : (
            <span aria-current="page" className="min-w-0 truncate">{label}</span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}

/** The top of every inner page. With `art` it becomes a coloured banner with the product on the right. */
export function PageHead({ title, intro, crumbs, art, children }) {
  const text = (
    <>
      <Words as="h1" now key={title} text={title} className={cn("h-section max-w-[20ch]", crumbs && "mt-3")} />
      {intro && <p className="mt-2.5 max-w-[46ch] text-lg">{intro}</p>}
    </>
  );
  if (!art)
    return (
      <header className="wrap pt-6 lg:pt-10">
        {crumbs}
        {text}
        {children}
      </header>
    );
  return (
    <header className="wrap pt-3 lg:pt-4">
      <div style={tileOf(art)} className="relative flex min-h-44 flex-col justify-center overflow-hidden rounded-xl bg-[var(--tile)] p-5 text-ink sm:p-8 lg:min-h-64 lg:px-12">
        <div className="relative z-10">{crumbs}</div>
        <div className="relative z-10 max-w-[62%]">{text}</div>
        <div className="relative z-10">{children}</div>
        <div key={art.img} className="absolute inset-y-0 right-0 w-[40%] duration-500 ease-out animate-in fade-in-0 slide-in-from-right-8 lg:right-[4%] lg:w-[34%]">
          <ProductArt art={art} loading="eager" sizes="(min-width: 1024px) 30rem, 42vw" className="p-3 lg:p-5" />
        </div>
      </div>
    </header>
  );
}
