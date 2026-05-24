"use server";

import { cookies } from "next/headers";

import {
  LOCALE_COOKIE_NAME,
  isAppLocale,
  type AppLocale,
} from "@/lib/i18n/config";

export async function saveLocalePreference(locale: AppLocale) {
  if (!isAppLocale(locale)) {
    throw new Error("Unsupported locale");
  }

  const cookieStore = await cookies();

  cookieStore.set(LOCALE_COOKIE_NAME, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });

  return { locale };
}
