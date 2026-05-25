import type { ReactNode } from "react";

import MobileContainer from "@/components/shared/MobileContainer";

type TransactionsShellProps = {
  children: ReactNode;
};

export default function TransactionsShell({ children }: TransactionsShellProps) {
  return (
    <MobileContainer>
      <div className="flex flex-1 flex-col gap-4">{children}</div>
    </MobileContainer>
  );
}
