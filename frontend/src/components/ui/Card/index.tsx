import type { ReactNode } from "react";

import {
  Card as BaseCard,
  CardAction,
  CardContent,
  CardHeader,
} from "@base/card";
import Link from "@ui/Link";
import Typography from "@ui/Typography";

interface Props {
  title: string;
  titleTo?: string;
  description?: string;
  action?: ReactNode;
  children?: ReactNode;
  hidden?: boolean;
  hiddenLabel?: string;
}

export default function Card(props: Props) {
  return (
    <BaseCard className={props.hidden ? "opacity-60" : undefined}>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <Typography variant="title">
            {props.titleTo ? (
              <Link
                to={props.titleTo}
                unstyled
                className="hover:text-primary hover:decoration-primary hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {props.title}
              </Link>
            ) : (
              props.title
            )}
          </Typography>
          {props.hidden ? (
            <Typography variant="caption" className="text-muted-foreground">
              {props.hiddenLabel ?? "Скрыто"}
            </Typography>
          ) : null}
        </div>
        {props.description ? (
          <Typography className="text-muted-foreground">
            {props.description}
          </Typography>
        ) : null}
        {props.action ? <CardAction>{props.action}</CardAction> : null}
      </CardHeader>
      {props.children ? <CardContent>{props.children}</CardContent> : null}
    </BaseCard>
  );
}

export type { Props as CardProps };
