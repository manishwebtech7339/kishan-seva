"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  Home09Icon,
  Plant01Icon,
  Store04Icon,
  TransactionHistoryIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { cn } from "@/lib/utils";
import {
  localizePathname,
  stripLocalePrefix,
  type AppLocale,
} from "@/lib/i18n/config";

type BottomNavKey =
  | "home"
  | "marketplace"
  | "transactions"
  | "customers"
  | "shops"
  | "profile";

type BottomNavItem = {
  key: BottomNavKey;
  href?: string;
  disabled?: boolean;
};

type MobileBottomNavbarProps = {
  items?: BottomNavItem[];
  className?: string;
};

const defaultItems: BottomNavItem[] = [
  { key: "home", href: "/home" },
  { key: "transactions", href: "/transactions" },
  { key: "customers", href: "/customers" },
  { key: "marketplace", href: "/marketplace" },
  { key: "shops", href: "/my-shops" },
  // { key: "profile", href: "/profile" },
];

const navMeta = {
  home: {
    icon: Home09Icon,
    isActive: (pathname: string) => pathname === "/home",
  },
  marketplace: {
    icon: Plant01Icon,
    isActive: (pathname: string) => pathname.startsWith("/marketplace"),
  },
  transactions: {
    icon: TransactionHistoryIcon,
    isActive: (pathname: string) => pathname.startsWith("/transactions"),
  },
  customers: {
    icon: UserIcon,
    isActive: (pathname: string) => pathname.startsWith("/customers"),
  },
  shops: {
    icon: Store04Icon,
    isActive: (pathname: string) => pathname.startsWith("/my-shops"),
  },
  profile: {
    icon: UserIcon,
    isActive: (pathname: string) => pathname.startsWith("/profile"),
  },
} satisfies Record<
  BottomNavKey,
  {
    icon: typeof Home09Icon;
    isActive: (pathname: string) => boolean;
  }
>;

export default function MobileBottomNavbar({
  items = defaultItems,
  className,
}: MobileBottomNavbarProps) {
  const pathname = usePathname();
  const locale = useLocale() as AppLocale;
  const pathnameWithoutLocale = stripLocalePrefix(pathname);
  const t = useTranslations("AppShell.bottomNav");

  return (
    <nav
      aria-label="Primary"
      className={cn(
        "rounded-full border border-border/70 bg-background/95 p-2 shadow-[0_-12px_30px_-20px_rgba(15,23,42,0.45)] backdrop-blur",
        className,
      )}
    >
      <ul className="grid grid-cols-5 gap-1">
        {items.map((item) => {
          const meta = navMeta[item.key];
          const href = item.href ?? "#";
          const localizedHref = item.href
            ? localizePathname(item.href, locale)
            : href;
          const isActive =
            !item.disabled && meta.isActive(pathnameWithoutLocale);
          const content = (
            <>
              <HugeiconsIcon icon={meta.icon} size={18} />
              <span>{t(item.key)}</span>
            </>
          );

          return (
            <li key={item.key}>
               
                <Link
                  href={localizedHref}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex min-h-12 flex-col items-center justify-center gap-1 rounded-full px-1.5 text-[10px] font-semibold leading-none transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                  )}
                >
                  {content}
                </Link>
              
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
