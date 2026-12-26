import { cn } from "@/lib/utils";

export const Bolt = ({ className }) => (
  <svg viewBox="0 0 24 24" className={cn("size-6", className)} aria-hidden="true">
    <path d="M14 1 4.5 14H11l-1.6 9L19.5 9.4H13z" fill="currentColor" />
  </svg>
);

/** The name in the shop's typeface. Replace it with the original artwork when the client supplies it. */
export const Logo = ({ className }) => (
  <span className={cn("flex items-center gap-2", className)}>
    <span className="grid size-9 place-items-center rounded-full bg-ink text-marigold">
      <Bolt className="size-5" />
    </span>
    <span className="text-[1.4rem] font-medium leading-none tracking-[-0.03em] [font-stretch:122%]">MyPower</span>
  </span>
);
