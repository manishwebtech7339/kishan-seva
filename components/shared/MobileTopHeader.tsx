import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type MobileTopHeaderProps = {
  title: string;
  icon?: ReactNode;
  leading?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
  titleClassName?: string;
  bodyClassName?: string;
};

export default function MobileTopHeader({
  title,
  icon,
  leading,
  actions,
  children,
  className,
  titleClassName,
  bodyClassName,
}: MobileTopHeaderProps) {
  return (
    <header
      className={cn(
        "overflow-hidden bg-background shadow-sm",
        className,
      )}
    >
      <div className="flex items-center gap-2 px-2 py-2 pr-4">
        {leading ? (
          <div className="shrink-0">{leading}</div>
        ) : null}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            {icon ? (
              <span className="text-primary [&_svg]:size-4">{icon}</span>
            ) : null}
            <p
              className={cn(
                "truncate text-base font-semibold tracking-tight text-primary line-clamp-1",
                titleClassName,
              )}
            >
              {title}
            </p>
          </div>
        </div>

        {actions ? (
          <div className="flex shrink-0 items-center gap-2">{actions}</div>
        ) : null}
      </div>

      {children ? <div className={cn("px-4 py-3", bodyClassName)}>{children}</div> : null}
    </header>
  );
}
