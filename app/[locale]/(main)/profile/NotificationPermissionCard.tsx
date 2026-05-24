"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon, Notification03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import {
  getNotificationPermissionServerSnapshot,
  readNotificationPermissionStatus,
  subscribeToNotificationPermissionStatus,
  type AppNotificationPermissionStatus,
} from "@/lib/notificationPermission";

function getLabel(
  t: ReturnType<typeof useTranslations>,
  status: AppNotificationPermissionStatus,
) {
  switch (status) {
    case "granted":
      return t("notification.enabledShort");
    case "denied":
      return t("notification.blockedShort");
    case "unsupported":
      return t("notification.unsupportedShort");
    case "default":
      return t("notification.askShort");
    default:
      return t("notification.loadingShort");
  }
}

export default function NotificationPermissionCard() {
  const t = useTranslations("Profile");
  const status = useSyncExternalStore(
    subscribeToNotificationPermissionStatus,
    readNotificationPermissionStatus,
    getNotificationPermissionServerSnapshot,
  ) as AppNotificationPermissionStatus;

  return (
    <Link
      href="/profile/notifications"
      className="flex items-center gap-3 rounded-3xl px-1 py-1 transition-colors hover:bg-muted/60"
    >
      <div className="grid size-11 shrink-0 place-content-center rounded-2xl bg-primary/10 text-primary">
        <HugeiconsIcon icon={Notification03Icon} size={18} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="font-medium">{t("notification.title")}</p>
        <p className="text-xs text-muted-foreground">{getLabel(t, status)}</p>
      </div>

      <div className="flex items-center gap-3">
        <span className="rounded-full bg-secondary/35 px-3 py-1 text-xs font-semibold text-secondary-foreground">
          {getLabel(t, status)}
        </span>
        <HugeiconsIcon
          icon={ArrowRight01Icon}
          size={18}
          className="shrink-0 text-muted-foreground"
        />
      </div>
    </Link>
  );
}
