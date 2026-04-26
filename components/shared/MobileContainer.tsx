import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type MobileContainerProps = {
  children: ReactNode;
  header?: ReactNode;
  bottomBar?: ReactNode;
  className?: string;
  contentClassName?: string;
};

export default function MobileContainer({
  children,
  header,
  bottomBar,
  className,
  contentClassName,
}: MobileContainerProps) {
  return (
    <main
      className={cn(
        "mx-auto flex h-svh w-full max-w-sm flex-col",
        className,
      )}
    >
      {header ? header : null}

      <div className={cn("flex flex-1 flex-col overflow-auto py-4 px-2", contentClassName)}>
        {children}
      </div>

      {bottomBar ? bottomBar : null}
    </main>
  );
}
