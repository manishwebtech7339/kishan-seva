"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  clearFirebaseMessagingToken,
  getFirebaseMessagingToken,
  storeFirebaseMessagingToken,
  subscribeToForegroundMessages,
} from "@/lib/firebaseMessaging";
import {
  getNotificationPermissionServerSnapshot,
  readNotificationPermissionStatus,
  subscribeToNotificationPermissionStatus,
} from "@/lib/notificationPermission";
import { stripLocalePrefix } from "@/lib/i18n/config";

type NotificationBootstrapProps = {
  webPushKey: string;
};

function isPublicRoute(pathname: string) {
  const pathnameWithoutLocale = stripLocalePrefix(pathname);

  return pathnameWithoutLocale === "/" || pathnameWithoutLocale.startsWith("/auth");
}

export default function NotificationBootstrap({
  webPushKey,
}: NotificationBootstrapProps) {
  const pathname = usePathname();
  const t = useTranslations("AppNotifications");
  const permissionStatus = useSyncExternalStore(
    subscribeToNotificationPermissionStatus,
    readNotificationPermissionStatus,
    getNotificationPermissionServerSnapshot,
  );

  useEffect(() => {
    if (!webPushKey || permissionStatus !== "granted" || isPublicRoute(pathname)) {
      return;
    }

    let isCancelled = false;

    async function syncMessagingToken() {
      try {
        const token = await getFirebaseMessagingToken(webPushKey);

        if (!token || isCancelled) {
          return;
        }

        storeFirebaseMessagingToken(token);

        const response = await fetch("/api/users/notification-devices", {
          method: "POST",
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify({ token }),
        });

        if (response.status === 401 || isCancelled) {
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to sync notification token");
        }
      } catch (error) {
        console.error(error);
      }
    }

    syncMessagingToken();

    return () => {
      isCancelled = true;
    };
  }, [pathname, permissionStatus, webPushKey]);

  useEffect(() => {
    let unsubscribe: () => void = () => {};
    let isDisposed = false;

    async function bindForegroundListener() {
      unsubscribe = await subscribeToForegroundMessages((payload) => {
        const title =
          payload.notification?.title || t("foreground.fallbackTitle");
        const description =
          payload.notification?.body ||
          payload.data?.body ||
          payload.data?.message ||
          undefined;

        toast(title, {
          description,
        });
      });

      if (isDisposed) {
        unsubscribe();
      }
    }

    bindForegroundListener();

    return () => {
      isDisposed = true;
      unsubscribe();
    };
  }, [t]);

  useEffect(() => {
    if (permissionStatus !== "denied") {
      return;
    }

    clearFirebaseMessagingToken().catch(console.error);
  }, [permissionStatus]);

  return null;
}
