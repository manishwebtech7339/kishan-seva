"use client";

import {
  deleteToken,
  getMessaging,
  getToken,
  isSupported,
  onMessage,
  type MessagePayload,
} from "firebase/messaging";

import { firebaseApp } from "@/lib/firebase";

const notificationTokenStorageKey = "kisan-seva:fcm-token";
const firebaseMessagingServiceWorkerScope =
  "/firebase-cloud-messaging-push-scope";

async function getBrowserMessaging() {
  if (typeof window === "undefined") {
    return null;
  }

  const supported = await isSupported();

  if (!supported) {
    return null;
  }

  return getMessaging(firebaseApp);
}

async function registerFirebaseMessagingServiceWorker() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return null;
  }

  return navigator.serviceWorker.register("/firebase-messaging-sw.js", {
    scope: firebaseMessagingServiceWorkerScope,
  });
}

export async function getFirebaseMessagingToken(webPushKey: string) {
  if (!webPushKey) {
    return null;
  }

  const messaging = await getBrowserMessaging();

  if (!messaging) {
    return null;
  }

  const serviceWorkerRegistration =
    await registerFirebaseMessagingServiceWorker();

  return getToken(messaging, {
    vapidKey: webPushKey,
    serviceWorkerRegistration: serviceWorkerRegistration ?? undefined,
  });
}

export async function subscribeToForegroundMessages(
  handler: (payload: MessagePayload) => void,
) {
  const messaging = await getBrowserMessaging();

  if (!messaging) {
    return () => undefined;
  }

  return onMessage(messaging, handler);
}

export function storeFirebaseMessagingToken(token: string) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(notificationTokenStorageKey, token);
}

export function readStoredFirebaseMessagingToken() {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem(notificationTokenStorageKey);
}

export async function clearFirebaseMessagingToken() {
  const storedToken = readStoredFirebaseMessagingToken();
  const messaging = await getBrowserMessaging();

  if (messaging) {
    try {
      await deleteToken(messaging);
    } catch {
      // Best effort cleanup so sign-out can continue.
    }
  }

  if (typeof window !== "undefined") {
    window.localStorage.removeItem(notificationTokenStorageKey);
  }

  return storedToken;
}
