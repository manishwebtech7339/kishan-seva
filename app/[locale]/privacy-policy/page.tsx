import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import LegalDocumentPage from "@/app/[locale]/LegalDocumentPage";
import {
  getLocalizedAlternates,
  getOpenGraphImage,
  getOpenGraphLocale,
  localizedUrl,
  publicRobots,
} from "@/lib/seo";
import type { AppLocale } from "@/lib/i18n/config";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("Legal.privacy");
  const title = t("title");
  const description = t("description");
  const ogImage = getOpenGraphImage(locale, title);

  return {
    title,
    description,
    alternates: getLocalizedAlternates("/privacy-policy", locale),
    robots: publicRobots,
    openGraph: {
      type: "website",
      locale: getOpenGraphLocale(locale),
      url: localizedUrl("/privacy-policy", locale as AppLocale),
      title,
      description,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage.url],
    },
  };
}

export default function PrivacyPolicyPage() {
  return <LegalDocumentPage namespace="privacy" />;
}
