import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { cn } from "@/lib/utils";

/** Lucide icons scale with the text around them. Brand logos (WhatsApp) come from Font Awesome, which Lucide does not have. */
export function Icon({ icon: Glyph, className, ...props }) {
  if (Glyph.iconName) return <FontAwesomeIcon icon={Glyph} className={className} {...props} />;
  return <Glyph size="1.15em" strokeWidth={1.5} aria-hidden="true" className={cn("inline-block shrink-0 align-[-0.2em]", className)} {...props} />;
}
