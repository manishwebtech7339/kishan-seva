import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import NotificationBootstrap from "@/components/shared/NotificationBootstrap";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import "./globals.css";
import { Toaster } from "sonner";
import { cn } from "@/lib/utils";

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
        <NextIntlClientProvider>
          <NotificationBootstrap webPushKey={firebaseCloudMessagingWebPushKey} />
          {children}
        </NextIntlClientProvider>
        <Toaster />
      </body>
    </html>
  );
}
