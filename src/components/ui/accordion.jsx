import * as A from "@radix-ui/react-accordion";
import { Icon } from "@/components/ui/icon";
import { PlusIcon } from "lucide-react";

export const Accordion = A.Root;
export const AccordionItem = ({ value, title, children }) => (
  <A.Item value={value} className="border-b">
    <A.Header>
      <A.Trigger className="group flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-medium transition-colors hover:text-brand">
        {title}
        <Icon icon={PlusIcon} className="shrink-0 text-muted-foreground transition-transform duration-500 group-data-[state=open]:rotate-45" />
      </A.Trigger>
    </A.Header>
    <A.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
      <div className="max-w-[70ch] pb-5 text-muted-foreground">{children}</div>
    </A.Content>
  </A.Item>
);
