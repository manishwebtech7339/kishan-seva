import type { ReactNode } from "react";

import MobileContainer from "@/components/shared/MobileContainer";

type HomeProps = {
  children: ReactNode;
};

export default function Home({ children }: HomeProps) {
  return (
    <MobileContainer
      contentClassName="bg-gradient-to-b from-secondary/10 via-background to-primary/0 pb-5"
    >
      <div className="flex flex-1 flex-col gap-6">{children}</div>
    </MobileContainer>
  );
}
