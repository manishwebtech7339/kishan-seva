import { hasLocale } from "next-intl";
import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import NotificationBootstrap from "@/components/shared/NotificationBootstrap";
import { PwaInstallProvider } from "@/components/shared/PwaInstall";
import { routing } from "@/lib/i18n/config";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const firebaseCloudMessagingWebPushKey =
    process.env.FIREBASE_CLOUD_MESSAGING_WEB_PUSH_KEY ?? "";

  return (
    <NextIntlClientProvider>
      <PwaInstallProvider>
        <Suspense>
          <NotificationBootstrap webPushKey={firebaseCloudMessagingWebPushKey} />
        </Suspense>
        {children}
      </PwaInstallProvider>
    </NextIntlClientProvider>
  );
}
