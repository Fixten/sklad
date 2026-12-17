import { cn } from "cn";
import type { ReactNode } from "react";

import Link from "@ui/Link";
import Typography from "@ui/Typography";

interface PageLayoutProps {
  back?: { to: string; label: string };
  title: string;
  caption?: ReactNode;
  className?: string;
  actions?: ReactNode;
  children?: ReactNode;
  hidden?: boolean;
  hiddenLabel?: string;
}

export default function PageLayout({
  back,
  title,
  caption,
  className,
  actions,
  children,
  hidden,
  hiddenLabel,
}: PageLayoutProps) {
  const titleBlock = (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Typography variant="display">{title}</Typography>
        {hidden ? (
          <Typography variant="caption" className="text-muted-foreground">
            {hiddenLabel ?? "Скрыто"}
          </Typography>
        ) : null}
      </div>
      {caption ? (
        <Typography variant="caption" className="text-muted-foreground">
          {caption}
        </Typography>
      ) : null}
    </div>
  );

  return (
    <div className={cn("flex w-full max-w-4xl flex-col gap-6", className)}>
      {back ? (
        <Link
          to={back.to}
          unstyled
          className="type-label text-muted-foreground hover:text-foreground w-fit focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {`← ${back.label}`}
        </Link>
      ) : null}
      {actions ? (
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">{titleBlock}</div>
          <div className="shrink-0">{actions}</div>
        </div>
      ) : (
        titleBlock
      )}
      {children}
    </div>
  );
}

export type { PageLayoutProps };
