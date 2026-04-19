"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { setLocaleAction } from "@/actions/locale";
import { cn } from "@/lib/utils";

export default function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("LanguageSwitcher");

  return (
    <form
      action={setLocaleAction}
      aria-label={t("label")}
      className="flex w-fit items-center rounded-md bg-muted p-1 text-[11px] font-black uppercase text-muted-foreground"
    >
      <input type="hidden" name="pathname" value={pathname} />
      <button
        type="submit"
        name="locale"
        value="en"
        className={cn(
          "rounded px-3 py-1.5",
          locale === "en" && "bg-background text-primary shadow-sm"
        )}
      >
        EN
      </button>
      <button
        type="submit"
        name="locale"
        value="hi"
        className={cn(
          "rounded px-3 py-1.5",
          locale === "hi" && "bg-background text-primary shadow-sm"
        )}
      >
        हिंदी
      </button>
    </form>
  );
}
