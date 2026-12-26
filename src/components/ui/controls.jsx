import * as C from "@radix-ui/react-checkbox";
import * as R from "@radix-ui/react-radio-group";
import * as Sl from "@radix-ui/react-slider";
import * as Sw from "@radix-ui/react-switch";
import { Icon } from "@/components/ui/icon";
import { CheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export const Checkbox = ({ className, ...props }) => (
  <C.Root
    className={cn(
      "grid size-5 shrink-0 place-items-center rounded-[0.35rem] border border-input bg-card transition-colors data-[state=checked]:border-primary data-[state=checked]:bg-primary",
      className,
    )}
    {...props}
  >
    <C.Indicator>
      <Icon icon={CheckIcon} className="block text-[0.7rem] text-primary-foreground" />
    </C.Indicator>
  </C.Root>
);

export const Switch = ({ className, ...props }) => (
  <Sw.Root
    className={cn("h-6 w-11 shrink-0 rounded-full bg-input p-0.5 transition-colors data-[state=checked]:bg-primary", className)}
    {...props}
  >
    <Sw.Thumb className="block size-5 rounded-full bg-white transition-transform data-[state=checked]:translate-x-5" />
  </Sw.Root>
);

export const Slider = ({ className, labels = [], value, ...props }) => (
  <Sl.Root value={value} className={cn("relative flex h-8 w-full touch-none select-none items-center", className)} {...props}>
    <Sl.Track className="relative h-1 grow rounded-full bg-input/70">
      <Sl.Range className="absolute h-full rounded-full bg-primary" />
    </Sl.Track>
    {value.map((_, i) => (
      <Sl.Thumb key={i} aria-label={labels[i]} className="block size-6 rounded-full border-[7px] border-primary bg-marigold transition-[scale] hover:scale-110 active:scale-95" />
    ))}
  </Sl.Root>
);

export const RadioGroup = ({ className, ...props }) => <R.Root className={cn("grid gap-3", className)} {...props} />;
export const RadioCard = ({ className, children, ...props }) => (
  <R.Item
    className={cn(
      "group flex w-full items-start gap-3 rounded-lg border border-input bg-card p-4 text-left data-[state=checked]:border-primary data-[state=checked]:ring-1 data-[state=checked]:ring-primary disabled:opacity-50",
      className,
    )}
    {...props}
  >
    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-input group-data-[state=checked]:border-primary">
      <R.Indicator className="size-2.5 rounded-full bg-primary" />
    </span>
    <span className="min-w-0 grow">{children}</span>
  </R.Item>
);
