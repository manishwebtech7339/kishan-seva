import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import MobileBottomNavbar from "@/components/shared/MobileBottomNavbar";
import MobileContainer from "@/components/shared/MobileContainer";
import MobileTopHeader from "@/components/shared/MobileTopHeader";
import { Button } from "@/components/ui/button";

type ProfilePageShellProps = {
  title: string;
  backHref?: string;
  backLabel?: string;
  leading?: ReactNode;
  actions?: ReactNode;
  showBottomBar?: boolean;
  contentClassName?: string;
  children: ReactNode;
};

export default function ProfilePageShell({
  title,
  backHref,
  backLabel,
  leading,
  actions,
  showBottomBar = true,
  contentClassName,
  children,
}: ProfilePageShellProps) {
  return (
    <MobileContainer
      header={
        <MobileTopHeader
          title={title}
          leading={
            backHref ? (
              <Button asChild variant="ghost" size="icon-sm">
                <Link href={backHref} aria-label={backLabel ?? title}>
                  <HugeiconsIcon icon={ArrowLeft01Icon} size={18} />
                </Link>
              </Button>
            ) : (
              leading
            )
          }
          actions={actions}
        />
      }
      bottomBar={showBottomBar ? <MobileBottomNavbar /> : undefined}
      contentClassName={contentClassName}
    >
      {children}
    </MobileContainer>
  );
}
