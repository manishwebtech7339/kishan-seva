export type AppNotificationPermissionStatus =
  | NotificationPermission
  | "unsupported"
  | "loading";

const NOTIFICATION_PERMISSION_EVENT = "app-notification-permission-change";

export function readNotificationPermissionStatus(): AppNotificationPermissionStatus {
  if (typeof window === "undefined") {
    return "loading";
  }

  if (!("Notification" in window)) {
    return "unsupported";
  }

  return window.Notification.permission;
}

export function canRequestNotificationPermission(
  status: AppNotificationPermissionStatus,
) {
  return status === "default";
}

export function subscribeToNotificationPermissionStatus(
  onStoreChange: () => void,
) {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const notify = () => onStoreChange();

  window.addEventListener("focus", notify);
  window.addEventListener(NOTIFICATION_PERMISSION_EVENT, notify);
  document.addEventListener("visibilitychange", notify);

  return () => {
    window.removeEventListener("focus", notify);
    window.removeEventListener(NOTIFICATION_PERMISSION_EVENT, notify);
    document.removeEventListener("visibilitychange", notify);
  };
}

export function getNotificationPermissionServerSnapshot() {
  return "loading" satisfies AppNotificationPermissionStatus;
}

export async function requestNotificationPermission() {
  if (typeof window === "undefined") {
    return "loading" satisfies AppNotificationPermissionStatus;
  }

  if (!("Notification" in window)) {
    return "unsupported" satisfies AppNotificationPermissionStatus;
  }

  const permission = await window.Notification.requestPermission();
  window.dispatchEvent(new Event(NOTIFICATION_PERMISSION_EVENT));

  return permission;
}
