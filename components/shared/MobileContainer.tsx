"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";

import HeaderSettingsMenu from "@/components/shared/HeaderSettingsMenu";
import AppShareButton from "@/components/shared/AppShareButton";
import {
  InstallAppBanner,
  InstallAppButton,
} from "@/components/shared/PwaInstall";
import MobileBottomNavbar from "@/components/shared/MobileBottomNavbar";
import {
  localizePathname,
  stripLocalePrefix,
  type AppLocale,
} from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

type MobileContainerProps = {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
};

const shellRoutePrefixes = [
  "/home",
  "/marketplace",
  "/transactions",
  "/my-shops",
  "/profile",
  "/contacts",
];

export default function MobileContainer({
  children,
  className,
  contentClassName,
}: MobileContainerProps) {
  const pathname = usePathname();
  const locale = useLocale() as AppLocale;
  const pathnameWithoutLocale = stripLocalePrefix(pathname);
  const showAppShell = shellRoutePrefixes.some(
    (route) =>
      pathnameWithoutLocale === route ||
      pathnameWithoutLocale.startsWith(`${route}/`),
  );

  return (
    <main
      className={cn(
        "mx-auto flex h-svh w-full max-w-sm flex-col",
        className,
      )}
    >
      {showAppShell ? (
        <header className="overflow-hidden bg-background shadow-sm">
          <div className="flex items-center gap-2 px-2 py-2 pr-4">
            <Link
              href={localizePathname("/home", locale)}
              aria-label="Kisan Kalyan"
              className="flex min-w-0 flex-1 items-center gap-3"
            >
              <div className="grid size-10 shrink-0 place-content-center overflow-hidden rounded-full bg-secondary/30">
                <Image
                  src="/logo.webp"
                  alt="Kisan Kalyan"
                  width={40}
                  height={40}
                  priority
                />
              </div>

              <p className="truncate text-base font-semibold tracking-tight text-primary">
                Kisan Kalyan
              </p>
            </Link>

            <div className="flex shrink-0 items-center gap-2">
              <InstallAppButton />
              <AppShareButton />
              <HeaderSettingsMenu />
            </div>
          </div>
          <InstallAppBanner />
        </header>
      ) : null}

      <div className={cn("flex flex-1 flex-col overflow-auto py-4 px-2", contentClassName)}>
        {children}
      </div>

      {showAppShell ? <MobileBottomNavbar /> : null}
    </main>
  );
}
