import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowLeft01Icon, Store04Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import HeaderSettingsMenu from "@/components/shared/HeaderSettingsMenu";
import { Button } from "@/components/ui/button";
import { localizePathname, type AppLocale } from "@/lib/i18n/config";

export default async function BlogHeader({
  locale,
  showBack = false,
  alternateHref,
}: {
  locale: AppLocale;
  showBack?: boolean;
  alternateHref?: string;
}) {
  const t = await getTranslations("Blog");

  return (
    <header className="sticky top-0 z-20 border-b border-border/60 bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href={localizePathname(showBack ? "/blogs" : "/", locale)}
          className="flex min-w-0 items-center gap-3"
        >
          {showBack ? (
            <span className="grid size-10 shrink-0 place-content-center rounded-2xl border bg-background">
              <HugeiconsIcon icon={ArrowLeft01Icon} size={18} />
            </span>
          ) : (
            <span className="grid size-10 shrink-0 place-content-center rounded-2xl bg-secondary/35">
              <Image
                src="/logo.webp"
                alt="Kisan Kalyan"
                width={40}
                height={40}
                priority
              />
            </span>
          )}
          <span className="min-w-0">
            <span className="block truncate font-semibold text-primary">
              {showBack ? t("backToBlogs") : "Kisan Kalyan"}
            </span>
            {!showBack ? (
              <span className="hidden text-xs text-muted-foreground sm:block">
                {t("headerTagline")}
              </span>
            ) : null}
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {alternateHref ? (
            <Button asChild variant="outline" size="sm">
              <Link href={alternateHref}>{t("alternateLanguage")}</Link>
            </Button>
          ) : (
            <HeaderSettingsMenu showSettingsLink={false} />
          )}
          <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
            <Link href={localizePathname("/marketplace", locale)}>
              <HugeiconsIcon icon={Store04Icon} size={16} />
              {t("marketplace")}
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link href={localizePathname("/auth/phone", locale)}>
              {t("startUsing")}
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
