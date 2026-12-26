import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md text-[0.95rem] font-medium transition-[background-color,border-color,color,scale] duration-300 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-[#2b3f38]",
        accent: "bg-marigold text-ink hover:bg-[#ffc34d]",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/70",
        outline: "border border-current/25 text-current hover:border-current/70",
        ghost: "text-foreground hover:bg-accent hover:text-accent-foreground",
        link: "h-auto! p-0! text-foreground underline underline-offset-4 hover:text-brand",
        destructive: "border border-destructive/50 text-destructive hover:bg-destructive/8",
        whatsapp: "bg-[#137a43] text-white hover:bg-[#0f6638]",
      },
      size: { default: "h-11 px-6", sm: "h-9 px-4", lg: "h-14 px-8 text-[1.0625rem]", icon: "size-11" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export function Button({ className, variant, size, asChild, ...props }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...(!asChild && !props.type ? { type: "button" } : {})}
      {...props}
    />
  );
}
