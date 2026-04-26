import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type MobileHeaderAvatarProps = {
  label: string;
  icon?: ReactNode;
  className?: string;
};

function getInitials(label: string) {
  return label
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function MobileHeaderAvatar({
  label,
  icon,
  className,
}: MobileHeaderAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-9 shrink-0 place-content-center rounded-full bg-gradient-to-br from-primary/20 via-secondary/60 to-primary/35 text-sm font-bold text-primary ring-2 ring-background shadow-sm",
        className,
      )}
    >
      {icon ? icon : getInitials(label)}
    </span>
  );
}
