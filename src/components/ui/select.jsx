import * as S from "@radix-ui/react-select";
import { Icon } from "@/components/ui/icon";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** options: [{ value, label, disabled? }] */
export function Select({ value, onValueChange, options, placeholder, className, disabled, ...trigger }) {
  return (
    <S.Root value={value} onValueChange={onValueChange} disabled={disabled}>
      <S.Trigger
        className={cn(
          "flex h-12 w-full items-center justify-between gap-2 rounded-lg border border-input bg-card px-4 text-left transition-colors hover:border-foreground/40 text-base text-foreground aria-invalid:border-destructive data-[placeholder]:text-muted-foreground disabled:opacity-60 [&>span:first-child]:truncate",
          className,
        )}
        {...trigger}
      >
        <S.Value placeholder={placeholder} />
        <S.Icon>
          <Icon icon={ChevronDownIcon} className="text-xs" />
        </S.Icon>
      </S.Trigger>
      <S.Portal>
        <S.Content
          data-lenis-prevent
          position="popper"
          sideOffset={4}
          className="z-[80] max-h-72 min-w-(--radix-select-trigger-width) overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-md"
        >
          <S.Viewport className="p-1">
            {options.map((o) => (
              <S.Item
                key={o.value}
                value={o.value}
                disabled={o.disabled}
                className="flex cursor-pointer items-center justify-between gap-4 rounded-[0.7rem] px-3 py-2 outline-none data-[disabled]:opacity-45 data-[highlighted]:bg-muted"
              >
                <S.ItemText>{o.label}</S.ItemText>
                <S.ItemIndicator>
                  <Icon icon={CheckIcon} className="text-xs text-primary" />
                </S.ItemIndicator>
              </S.Item>
            ))}
          </S.Viewport>
        </S.Content>
      </S.Portal>
    </S.Root>
  );
}
