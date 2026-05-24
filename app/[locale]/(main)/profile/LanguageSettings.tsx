"use client";

import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { CheckmarkCircle02Icon, Globe02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { localizePathname, type AppLocale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

import { saveLocalePreference } from "./actions";

const languageOptions: AppLocale[] = ["hi", "en"];

export default function LanguageSettings() {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale() as AppLocale;
  const t = useTranslations("Profile");
  const [isPending, startTransition] = useTransition();

  function handleLocaleChange(nextLocale: AppLocale) {
    if (nextLocale === locale) {
      return;
    }

    startTransition(async () => {
      try {
        await saveLocalePreference(nextLocale);
        toast.success(t("language.updated"));
        router.replace(localizePathname(pathname, nextLocale));
        router.refresh();
      } catch {
        toast.error(t("language.updateFailed"));
      }
    });
  }

  return (
    <div className="space-y-4">
      <p className="px-1 text-sm text-muted-foreground">
        {t("language.description")}
      </p>

      {languageOptions.map((option) => {
        const isActive = option === locale;
        const label =
          option === "hi" ? t("language.hindiLabel") : t("language.englishLabel");
        const description =
          option === "hi"
            ? t("language.hindiDescription")
            : t("language.englishDescription");

        return (
          <Card
            key={option}
            className={cn(
              "border border-border/70 shadow-sm transition-colors",
              isActive && "border-primary/25 bg-primary/5",
            )}
          >
            <CardContent className="flex items-center gap-4">
              <div className="grid size-12 shrink-0 place-content-center rounded-2xl bg-primary/10 text-primary">
                <HugeiconsIcon icon={Globe02Icon} size={20} />
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="text-base">{label}</h2>
                <p className="text-sm text-muted-foreground">{description}</p>
              </div>

              <Button
                type="button"
                variant={isActive ? "secondary" : "outline"}
                size="sm"
                disabled={isPending}
                onClick={() => handleLocaleChange(option)}
              >
                {isActive ? (
                  <>
                    <HugeiconsIcon icon={CheckmarkCircle02Icon} size={16} />
                    {t("language.selected")}
                  </>
                ) : (
                  t("language.choose")
                )}
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
