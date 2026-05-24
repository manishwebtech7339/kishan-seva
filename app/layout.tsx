import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import NotificationBootstrap from "@/components/shared/NotificationBootstrap";
import { PwaInstallProvider } from "@/components/shared/PwaInstall";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import "./globals.css";
import { Toaster } from "sonner";
import { cn } from "@/lib/utils";
import NextTopLoader from "nextjs-toploader";
import { FirebaseProvider } from "./FirebaseProvider";
import { Analytics } from "@vercel/analytics/next";
import {
  buildKeywords,
  getOpenGraphImage,
  getOpenGraphLocale,
  getSiteUrl,
  publicRobots,
} from "@/lib/seo";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("Metadata");
  const defaultTitle = t("defaultTitle");
  const defaultDescription = t("defaultDescription");
  const siteName = t("siteName");
  const ogImage = getOpenGraphImage(locale, defaultTitle);

  return {
    metadataBase: new URL(getSiteUrl()),
    applicationName: siteName,
    title: {
      default: defaultTitle,
      template: `%s | ${siteName}`,
    },
    description: defaultDescription,
    keywords: buildKeywords(t.raw("defaultKeywords") as string[]),
    robots: publicRobots,
    openGraph: {
      type: "website",
      locale: getOpenGraphLocale(locale),
      url: "/",
      siteName,
      title: defaultTitle,
      description: defaultDescription,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: defaultTitle,
      description: defaultDescription,
      images: [ogImage.url],
    },
    manifest: "/site.webmanifest",
    icons: {
      icon: [
        { url: "/favicon.ico" },
        {
          url: "/favicon-16x16.png",
          sizes: "16x16",
          type: "image/png",
        },
        {
          url: "/favicon-32x32.png",
          sizes: "32x32",
          type: "image/png",
        },
      ],
      apple: "/apple-touch-icon.png",
    },
    appleWebApp: {
      capable: true,
      title: siteName,
      statusBarStyle: "default",
    },
    other: {
      "mobile-web-app-capable": "yes",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const firebaseCloudMessagingWebPushKey =
    process.env.FIREBASE_CLOUD_MESSAGING_WEB_PUSH_KEY ??
    "";

  return (
    <html
      lang={locale}
      className={cn(
        "h-full",
        "antialiased",
        geistSans.variable,
        geistMono.variable,
        "font-sans",
        inter.variable
      )}
    >
      <body>
        <NextTopLoader
          color="#22c55e"
          initialPosition={0.08}
          crawlSpeed={200}
          height={3}
          crawl={true}
          showSpinner={false}
          easing="ease"
          speed={300}
          shadow="0 0 10px #22c55e, 0 0 5px #22c55e"
        />
        <NextIntlClientProvider>
          <PwaInstallProvider>
            <NotificationBootstrap
              webPushKey={firebaseCloudMessagingWebPushKey}
            />
            <FirebaseProvider />
            {children}
          </PwaInstallProvider>
        </NextIntlClientProvider>
        <Toaster />
        <Analytics />
      </body>
    </html>
  );
}
