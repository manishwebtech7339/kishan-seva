import { defineRouting } from "next-intl/routing";

export const APP_LOCALES = ["en", "hi"] as const;
export type AppLocale = (typeof APP_LOCALES)[number];

export const DEFAULT_LOCALE: AppLocale = "hi";
export const LOCALE_COOKIE_NAME = "locale";

export const routing = defineRouting({
  locales: APP_LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: "always",
  localeCookie: {
    name: LOCALE_COOKIE_NAME,
  },
});

export function isAppLocale(value: unknown): value is AppLocale {
  return (
    typeof value === "string" &&
    APP_LOCALES.includes(value as AppLocale)
  );
}

export function stripLocalePrefix(pathname: string) {
  const normalizedPathname = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const [, maybeLocale, ...rest] = normalizedPathname.split("/");

  if (isAppLocale(maybeLocale)) {
    return `/${rest.join("/")}`.replace(/\/$/, "") || "/";
  }

  return normalizedPathname;
}

export function localizePathname(pathname: string, locale: AppLocale) {
  const pathnameWithoutLocale = stripLocalePrefix(pathname);

  return pathnameWithoutLocale === "/"
    ? `/${locale}`
    : `/${locale}${pathnameWithoutLocale}`;
}
