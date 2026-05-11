import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import NotificationBootstrap from "@/components/shared/NotificationBootstrap";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import "./globals.css";
import { Toaster } from "sonner";
import { cn } from "@/lib/utils";
import NextTopLoader from 'nextjs-toploader';
import { FirebaseProvider } from "./FirebaseProvider";
import { Analytics } from "@vercel/analytics/next"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");

  return {
    title: t("title"),
    description: t("description"),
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
          <NotificationBootstrap webPushKey={firebaseCloudMessagingWebPushKey} />
           <FirebaseProvider />
          {children}
        </NextIntlClientProvider>
        <Toaster />
        <Analytics />
      </body>
    </html>
  );
}
