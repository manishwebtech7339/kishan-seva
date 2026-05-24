import type { Metadata } from "next";

import {
  APP_LOCALES,
  localizePathname,
  type AppLocale,
} from "@/lib/i18n/config";

function normalizeUrl(value?: string | null) {
  const trimmedValue = value?.trim();

  if (!trimmedValue) {
    return null;
  }

  try {
    return new URL(trimmedValue).origin;
  } catch {
    return null;
  }
}

export function getSiteUrl() {
  return (
    normalizeUrl(process.env.NEXT_PUBLIC_SITE_URL) ||
    normalizeUrl(process.env.BETTER_AUTH_URL!) ||
    "https://kisankalyan.in"
  );
}

export function absoluteUrl(path = "/") {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  return new URL(normalizedPath, getSiteUrl()).toString();
}

export function localizedUrl(path: string, locale: AppLocale) {
  return absoluteUrl(localizePathname(path, locale));
}

export function getLanguageAlternates(path: string) {
  const languages = Object.fromEntries(
    APP_LOCALES.map((locale) => [
      locale,
      localizedUrl(path, locale),
    ]),
  ) as Record<AppLocale, string>;

  return {
    canonical: localizedUrl(path, "hi"),
    languages: {
      ...languages,
      "x-default": localizedUrl(path, "hi"),
    },
  };
}

export function getLocalizedAlternates(path: string, locale: string) {
  const appLocale = locale === "en" ? "en" : "hi";

  return {
    canonical: localizedUrl(path, appLocale),
    languages: getLanguageAlternates(path).languages,
  };
}

export function resolveSeoImageUrl(
  imagePath?: string | null,
  fallbackPath = "/og-images/og-image-en.webp",
) {
  if (imagePath?.trim()) {
    if (/^https?:\/\//i.test(imagePath)) {
      return imagePath.trim();
    }

    return absoluteUrl(imagePath.trim());
  }

  return absoluteUrl(fallbackPath);
}

export function getOpenGraphLocale(locale: string) {
  return locale === "hi" ? "hi_IN" : "en_IN";
}

export function getLocalizedOgImagePath(locale: string) {
  return locale === "hi"
    ? "/og-images/og-image-hi.webp"
    : "/og-images/og-image-en.webp";
}

export function getOpenGraphImage(locale: string, alt: string) {
  return {
    url: absoluteUrl(getLocalizedOgImagePath(locale)),
    width: 1200,
    height: 630,
    alt,
  };
}

export function buildKeywords(
  ...groups: Array<ReadonlyArray<string | null | undefined>>
) {
  return [
    ...new Set(
      groups
        .flat()
        .map((value) => value?.trim())
        .filter((value): value is string => Boolean(value)),
    ),
  ];
}

export function formatSeoLabel(value: string) {
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function cleanDescription(value: string, maxLength = 160) {
  const normalizedValue = value.replace(/\s+/g, " ").trim();

  if (normalizedValue.length <= maxLength) {
    return normalizedValue;
  }

  return `${normalizedValue.slice(0, maxLength - 1).trimEnd()}…`;
}

export const publicRobots: Metadata["robots"] = {
  index: true,
  follow: true,
  nocache: true,
  googleBot: {
    index: true,
    follow: true,
    noimageindex: false,
    "max-snippet": -1,
    "max-image-preview": "large",
    "max-video-preview": -1,
  },
};

export const nonCanonicalRobots: Metadata["robots"] = {
  index: false,
  follow: true,
  nocache: true,
  googleBot: {
    index: false,
    follow: true,
    noimageindex: false,
    "max-snippet": -1,
    "max-image-preview": "large",
    "max-video-preview": -1,
  },
};

export const privateRobots: Metadata["robots"] = {
  index: false,
  follow: false,
  nocache: true,
  googleBot: {
    index: false,
    follow: false,
    noimageindex: true,
  },
};
