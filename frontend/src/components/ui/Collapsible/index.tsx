import type { ReactNode } from "react";

import {
  Collapsible as BaseCollapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@base/collapsible";
import { ChevronDown } from "@ui/Icon";
import Typography from "@ui/Typography";

interface Props {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  defaultOpen?: boolean;
}

export default function Collapsible(props: Props) {
  return (
    <BaseCollapsible
      defaultOpen={props.defaultOpen ?? true}
      className={props.className}
    >
      <div className="flex items-center justify-between gap-4">
        <Typography
          tagName="h2"
          variant="label"
          className="text-muted-foreground min-w-0"
        >
          <CollapsibleTrigger
            type="button"
            className="flex min-w-0 cursor-pointer items-center gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <ChevronDown aria-hidden="true" className="shrink-0" />
            <Typography tagName="span" variant="label" className="min-w-0">
              {props.title}
            </Typography>
          </CollapsibleTrigger>
        </Typography>
        {props.action}
      </div>
      <CollapsibleContent keepMounted className="mt-6 flex flex-col gap-6">
        {props.children}
      </CollapsibleContent>
    </BaseCollapsible>
  );
}
