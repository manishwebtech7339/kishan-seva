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
  const t = await getTranslations("Legal.terms");
  const title = t("title");
  const description = t("description");
  const ogImage = getOpenGraphImage(locale, title);

  return {
    title,
    description,
    alternates: getLocalizedAlternates("/terms-and-conditions", locale),
    robots: publicRobots,
    openGraph: {
      type: "website",
      locale: getOpenGraphLocale(locale),
      url: localizedUrl("/terms-and-conditions", locale as AppLocale),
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

export default function TermsAndConditionsPage() {
  return <LegalDocumentPage namespace="terms" />;
}
