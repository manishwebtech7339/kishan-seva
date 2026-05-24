import type { ReactNode } from "react";

import MobileContainer from "@/components/shared/MobileContainer";

type ProfilePageShellProps = {
  contentClassName?: string;
  children: ReactNode;
};

export default function ProfilePageShell({
  contentClassName,
  children,
}: ProfilePageShellProps) {
  return (
    <MobileContainer contentClassName={contentClassName}>
      {children}
    </MobileContainer>
  );
}
