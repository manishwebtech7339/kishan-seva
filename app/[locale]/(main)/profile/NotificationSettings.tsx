"use client";

import { useSyncExternalStore, useTransition } from "react";
import { useTranslations } from "next-intl";
import {
  Notification03Icon,
  ShieldKeyIcon,
  SmartphoneChargingIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  canRequestNotificationPermission,
  getNotificationPermissionServerSnapshot,
  readNotificationPermissionStatus,
  requestNotificationPermission,
  subscribeToNotificationPermissionStatus,
  type AppNotificationPermissionStatus,
} from "@/lib/notificationPermission";

function PermissionStateCard({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon: typeof Notification03Icon;
}) {
  return (
    <Card className="shadow-sm">
      <CardContent className="flex items-start gap-4">
        <div className="grid size-12 shrink-0 place-content-center rounded-2xl bg-primary/10 text-primary">
          <HugeiconsIcon icon={icon} size={20} />
        </div>

        <div className="space-y-1">
          <h2 className="text-base">{title}</h2>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function NotificationSettings() {
  const t = useTranslations("Profile");
  const [isPending, startTransition] = useTransition();
  const status = useSyncExternalStore(
    subscribeToNotificationPermissionStatus,
    readNotificationPermissionStatus,
    getNotificationPermissionServerSnapshot,
  ) as AppNotificationPermissionStatus;

  function handleEnable() {
    startTransition(async () => {
      try {
        const nextStatus = await requestNotificationPermission();

        if (nextStatus === "granted") {
          toast.success(t("notification.enabledToast"));
          return;
        }

        if (nextStatus === "denied") {
          toast.error(t("notification.blockedToast"));
        }
      } catch {
        toast.error(t("notification.enableFailed"));
      }
    });
  }

  let stateTitle = t("notification.askTitle");
  let stateDescription = t("notification.askDescription");
  let stateIcon = Notification03Icon;

  if (status === "granted") {
    stateTitle = t("notification.enabledTitle");
    stateDescription = t("notification.enabledDescription");
    stateIcon = ShieldKeyIcon;
  } else if (status === "denied") {
    stateTitle = t("notification.blockedTitle");
    stateDescription = t("notification.blockedDescription");
    stateIcon = SmartphoneChargingIcon;
  } else if (status === "unsupported") {
    stateTitle = t("notification.unsupportedTitle");
    stateDescription = t("notification.unsupportedDescription");
    stateIcon = SmartphoneChargingIcon;
  }

  return (
    <div className="space-y-4">
      <p className="px-1 text-sm text-muted-foreground">
        {t("notification.description")}
      </p>

      <PermissionStateCard
        title={stateTitle}
        description={stateDescription}
        icon={stateIcon}
      />

      {canRequestNotificationPermission(status) ? (
        <Button
          type="button"
          className="h-12 w-full font-semibold"
          disabled={isPending}
          onClick={handleEnable}
        >
          {isPending
            ? t("notification.enabling")
            : t("notification.enableButton")}
        </Button>
      ) : null}

      <Card className="shadow-sm">
        <CardContent className="space-y-2">
          <h2 className="text-base">{t("notification.whenWeAskTitle")}</h2>
          <p className="text-sm text-muted-foreground">
            {t("notification.whenWeAskDescription")}
          </p>
          <p className="text-sm text-muted-foreground">
            {t("notification.browserHint")}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
