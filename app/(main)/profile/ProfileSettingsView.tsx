import type { ReactNode } from "react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  ArrowRight01Icon,
  Globe02Icon,
  HelpCircleIcon,
  Notification03Icon,
  ShieldKeyIcon,
  Store04Icon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import MobileHeaderAvatar from "@/components/shared/MobileHeaderAvatar";
import { Card, CardContent } from "@/components/ui/card";
import type { AppLocale } from "@/lib/i18n/config"; 

import NotificationPermissionCard from "./NotificationPermissionCard";
import ProfilePageShell from "./ProfilePageShell";
import ProfileSignOutButton from "./ProfileSignOutButton";

type ProfileSettingsViewProps = {
  user: {
    name?: string | null;
    phone: string;
  };
  shopCount: number;
  locale: AppLocale;
  appVersion: string;
};

function getInitials(name: string | null | undefined) {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? [];

  if (parts.length === 0) {
    return "KS";
  }

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function SettingsLinkRow({
  href,
  label,
  helper,
  icon,
  trailing,
}: {
  href: string;
  label: string;
  helper?: string;
  icon: typeof UserIcon;
  trailing?: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-3xl px-1 py-1 transition-colors hover:bg-muted/60"
    >
      <div className="grid size-11 shrink-0 place-content-center rounded-2xl bg-primary/10 text-primary">
        <HugeiconsIcon icon={icon} size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="font-medium">{label}</p>
        {helper ? <p className="text-xs text-muted-foreground">{helper}</p> : null}
      </div>

      {trailing ?? (
        <HugeiconsIcon
          icon={ArrowRight01Icon}
          size={18}
          className="shrink-0 text-muted-foreground"
        />
      )}
    </Link>
  );
}

function SectionCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-2">
      <small className="px-1 block font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </small>
      <Card className="shadow-sm">
        <CardContent className="space-y-2">{children}</CardContent>
      </Card>
    </section>
  );
}

export default async function ProfileSettingsView({
  user,
  shopCount,
  locale,
  appVersion,
}: ProfileSettingsViewProps) {
  const t = await getTranslations("Profile");
  const displayName = user.name?.trim() || t("main.fallbackName");
  const localeLabel =
    locale === "hi" ? t("language.hindiLabel") : t("language.englishLabel");

  return (
    <ProfilePageShell
      title={t("headerTitle")}
      leading={
        <MobileHeaderAvatar
          label={displayName}
          icon={<HugeiconsIcon icon={UserIcon} size={18} />}
        />
      }
      showBottomBar
      contentClassName="bg-gradient-to-b from-secondary/10 via-background to-primary/0 pb-5"
    >
      <div className="space-y-6">
        <Card className="shadow-sm">
          <CardContent className="flex items-center gap-4">
            <div className="relative flex size-16 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-primary to-secondary text-xl font-black text-primary-foreground shadow-sm">
              {getInitials(user.name)}
              <span className="absolute -bottom-1 -right-1 grid size-6 place-content-center rounded-full border-4 border-card bg-primary text-primary-foreground">
                <HugeiconsIcon icon={ShieldKeyIcon} size={12} />
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-2xl leading-tight">{displayName}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{user.phone}</p>
            </div>
          </CardContent>
        </Card>

        <SectionCard title={t("main.accountSettings")}>
          <SettingsLinkRow
            href="/profile/edit"
            label={t("main.editProfile")}
            icon={UserIcon}
          />
          <SettingsLinkRow
            href="/my-shops"
            label={t("main.myShops")}
            helper={t("main.shopCount", { count: shopCount })}
            icon={Store04Icon}
          />
        </SectionCard>

        <SectionCard title={t("main.appPreferences")}>
          <SettingsLinkRow
            href="/profile/language"
            label={t("language.title")}
            helper={localeLabel}
            icon={Globe02Icon}
            trailing={
              <span className="rounded-full bg-secondary/35 px-3 py-1 text-xs font-semibold text-secondary-foreground">
                {localeLabel}
              </span>
            }
          />
          <NotificationPermissionCard />
        </SectionCard>

        <SectionCard title={t("main.support")}>
          <SettingsLinkRow
            href="/profile/help-center"
            label={t("helpCenter.title")}
            icon={HelpCircleIcon}
          />
          <SettingsLinkRow
            href="/profile/privacy-policy"
            label={t("privacy.title")}
            icon={Notification03Icon}
          />
        </SectionCard>

        <ProfileSignOutButton />
         

        <p className="text-center text-xs text-muted-foreground">
          {t("main.version", { version: appVersion })}
        </p>
      </div>
    </ProfilePageShell>
  );
}
