"use client";

import Link from "next/link";
import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Globe02Icon, Settings02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { toast } from "sonner";

import { saveLocalePreference } from "@/app/[locale]/(main)/profile/actions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  isAppLocale,
  localizePathname,
  type AppLocale,
} from "@/lib/i18n/config";

const languageOptions: AppLocale[] = ["hi", "en"];

type HeaderSettingsMenuProps = {
  showSettingsLink?: boolean;
};

export default function HeaderSettingsMenu({
  showSettingsLink = true,
}: HeaderSettingsMenuProps) {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale() as AppLocale;
  const t = useTranslations("AppShell.header");
  const profileT = useTranslations("Profile");
  const [isPending, startTransition] = useTransition();

  function handleLocaleChange(nextLocale: string) {
    if (!isAppLocale(nextLocale) || nextLocale === locale) {
      return;
    }

    startTransition(async () => {
      try {
        await saveLocalePreference(nextLocale);
        toast.success(profileT("language.updated"));
        router.replace(localizePathname(pathname, nextLocale));
        router.refresh();
      } catch {
        toast.error(profileT("language.updateFailed"));
      }
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t("openQuickSettings")}
        >
          <HugeiconsIcon icon={Settings02Icon} size={18} />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel>{t("quickSettings")}</DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuLabel className="flex items-center gap-2">
          <HugeiconsIcon icon={Globe02Icon} size={14} />
          {t("language")}
        </DropdownMenuLabel>

        <DropdownMenuRadioGroup value={locale} onValueChange={handleLocaleChange}>
          {languageOptions.map((option) => {
            const label =
              option === "hi"
                ? profileT("language.hindiLabel")
                : profileT("language.englishLabel");

            return (
              <DropdownMenuRadioItem
                key={option}
                value={option}
                disabled={isPending}
              >
                <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
                  <span>{label}</span>
                  <span className="text-xs text-muted-foreground">
                    {option.toUpperCase()}
                  </span>
                </span>
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>

        {showSettingsLink ? (
          <>
            <DropdownMenuSeparator />

            <DropdownMenuItem asChild>
              <Link href={localizePathname("/profile", locale)}>
                <HugeiconsIcon icon={Settings02Icon} size={16} />
                {t("settings")}
              </Link>
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
