import * as LabelPrimitive from "@radix-ui/react-label";
import { cloneElement, useId } from "react";
import { cn } from "@/lib/utils";

const field =
  "w-full rounded-lg border border-input bg-card px-4 text-base transition-colors hover:border-foreground/40 text-foreground placeholder:text-muted-foreground aria-invalid:border-destructive disabled:opacity-60";

export const Input = ({ className, ...props }) => <input className={cn(field, "h-12", className)} {...props} />;
export const Textarea = ({ className, ...props }) => <textarea rows={4} className={cn(field, "py-2.5", className)} {...props} />;
export const Label = ({ className, ...props }) => (
  <LabelPrimitive.Root className={cn("text-sm font-medium", className)} {...props} />
);

/** Label + control + hint or error, wired together for screen readers. */
export function Field({ label, error, hint, className, children }) {
  const id = useId();
  return (
    <div className={cn("grid content-start gap-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      {cloneElement(children, { id, "aria-invalid": !!error, "aria-describedby": error || hint ? `${id}-d` : undefined })}
      {(error || hint) && (
        <p id={`${id}-d`} className={cn("text-sm", error ? "font-medium text-destructive" : "text-muted-foreground")}>
          {error || hint}
        </p>
      )}
    </div>
  );
}
