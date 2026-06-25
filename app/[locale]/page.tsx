import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import {
  ArrowRight01Icon,
  Location01Icon,
  MapPinpoint01Icon,
  Notification03Icon,
  Shield01Icon,
  Store04Icon,
  TractorIcon,
  TransactionHistoryIcon,
  Wallet01Icon,
  WhatsappIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import HeaderSettingsMenu from "@/components/shared/HeaderSettingsMenu";
import {
  InstallAppFloatingBadge,
  LandingInstallPrimaryButton,
} from "@/components/shared/PwaInstall";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { checkSession } from "@/db/helper";
import { getPostAuthRedirectPath } from "@/lib/common/auth";
import {
  absoluteUrl,
  buildKeywords,
  getLocalizedAlternates,
  getOpenGraphImage,
  getOpenGraphLocale,
  localizedUrl,
  publicRobots,
} from "@/lib/seo";
import { localizePathname, type AppLocale } from "@/lib/i18n/config";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("Metadata");
  const title = t("landingTitle");
  const description = t("landingDescription");
  const ogImage = getOpenGraphImage(locale, title);

  return {
    title: {
      absolute: title,
    },
    description,
    keywords: buildKeywords(
      t.raw("defaultKeywords") as string[],
      t.raw("landingKeywords") as string[],
    ),
    alternates: {
      ...getLocalizedAlternates("/", locale),
    },
    robots: publicRobots,
    openGraph: {
      type: "website",
      locale: getOpenGraphLocale(locale),
      url: localizedUrl("/", locale as AppLocale),
      siteName: t("siteName"),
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

export default async function Home() {
  const locale = await getLocale();
  const appLocale = locale as AppLocale;
  const session = await checkSession();

  if (session?.user) {
    redirect(
      localizePathname(await getPostAuthRedirectPath(session.user), appLocale),
    );
  }

  const t = await getTranslations("AuthStart");
  const seoT = await getTranslations("Metadata");
  const privacyT = await getTranslations("Legal.privacy");
  const termsT = await getTranslations("Legal.terms");
  const whatsappHref = `https://wa.me/917339928167?text=${encodeURIComponent(
    t("contact.prefilledMessage"),
  )}`;
  const websiteUrl = localizedUrl("/", appLocale);
  const marketplaceHref = localizePathname("/marketplace", appLocale);
  const marketplaceUrl = localizedUrl("/marketplace", appLocale);
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: seoT("siteName"),
      url: websiteUrl,
      description: seoT("landingDescription"),
      inLanguage: locale,
      potentialAction: {
        "@type": "SearchAction",
        target: `${marketplaceUrl}?search={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: seoT("siteName"),
      url: websiteUrl,
      logo: absoluteUrl("/logo.webp"),
      description: seoT("defaultDescription"),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: seoT("siteName"),
      url: websiteUrl,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      inLanguage: locale,
      description: seoT("landingDescription"),
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "INR",
      },
    },
  ];

  const provideItems = [
    {
      icon: TransactionHistoryIcon,
      title: t("provide.items.transactions.title"),
      description: t("provide.items.transactions.description"),
    },
    {
      icon: Store04Icon,
      title: t("provide.items.shops.title"),
      description: t("provide.items.shops.description"),
    },
    {
      icon: MapPinpoint01Icon,
      title: t("provide.items.marketplace.title"),
      description: t("provide.items.marketplace.description"),
    },
  ];

  const helpItems = [
    {
      icon: Wallet01Icon,
      title: t("help.items.mobile.title"),
      description: t("help.items.mobile.description"),
    },
    {
      icon: Notification03Icon,
      title: t("help.items.organized.title"),
      description: t("help.items.organized.description"),
    },
    {
      icon: Location01Icon,
      title: t("help.items.local.title"),
      description: t("help.items.local.description"),
    },
  ];

  const freePoints = [
    t("free.points.farmers"),
    t("free.points.shops"),
    t("free.points.management"),
  ];

  

  const heroPanelPoints = [
    {
      icon: TractorIcon,
      label: t("hero.panelPoints.money"),
    },
    {
      icon: Store04Icon,
      label: t("hero.panelPoints.market"),
    },
    {
      icon: Shield01Icon,
      label: t("hero.panelPoints.profile"),
    },
  ];

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,rgba(242,252,236,0.9),rgba(255,255,255,1)_24%,rgba(255,249,232,0.95)_100%)] text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData),
        }}
      />
      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            href={localizePathname("/", appLocale)}
            aria-label="Kisan Kalyan"
            className="flex min-w-0 items-center gap-3"
          >
            <div className="grid size-11 shrink-0 place-content-center rounded-2xl bg-secondary/35 ring-1 ring-secondary/40">
              <Image
                src="/logo.webp"
                alt="Kisan Kalyan"
                width={44}
                height={44}
                priority
              />
            </div>

            <div className="min-w-0">
              <p className="truncate text-base font-semibold tracking-tight text-primary sm:text-lg">
                Kisan Kalyan
              </p>
              <p className="hidden text-xs text-muted-foreground sm:block">
                {t("nav.tagline")}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <nav className="hidden items-center gap-5 text-sm text-muted-foreground md:flex">
              <Link href="#provide" className="transition-colors hover:text-foreground">
                {t("nav.provide")}
              </Link>
              <Link href={marketplaceHref} className="transition-colors hover:text-foreground">
                {t("nav.marketplace")}
              </Link>
              <Link
                href={localizePathname("/blogs", appLocale)}
                className="transition-colors hover:text-foreground"
              >
                {t("nav.blog")}
              </Link>
              <Link href="#free" className="transition-colors hover:text-foreground">
                {t("nav.free")}
              </Link>
              <Link href="#contact" className="transition-colors hover:text-foreground">
                {t("nav.contact")}
              </Link>
            </nav>

            <HeaderSettingsMenu showSettingsLink={false} />

            <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
              <Link href={marketplaceHref}>
                <HugeiconsIcon icon={Store04Icon} size={16} />
                {t("nav.marketplace")}
              </Link>
            </Button>

            <LandingInstallPrimaryButton className="w-auto sm:w-40" />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pt-12">
        <section className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Badge
              variant="secondary"
              className="rounded-full px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]"
            >
              {t("hero.badge")}
            </Badge>

            <div className="space-y-4">
              <h1 className="max-w-3xl text-4xl leading-tight sm:text-5xl lg:text-6xl">
                {t("hero.titleStart")}{" "}
                <span className="text-primary">{t("hero.titleAccent")}</span>{" "}
                {t("hero.titleEnd")}
              </h1>

              <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
                {t("hero.description")}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild className="h-12 px-6 text-sm font-semibold">
                <Link href={localizePathname("/auth/phone", appLocale)}>
                  {t("hero.primaryCta")}
                  <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                className="h-12 px-6 text-sm font-semibold"
              >
                <Link href={marketplaceHref}>
                  <HugeiconsIcon icon={Store04Icon} size={18} />
                  {t("nav.marketplace")}
                </Link>
              </Button>
            </div>

          
          </div>

          <Card className="overflow-hidden border border-primary/10 bg-gradient-to-br from-primary/10 via-background to-secondary/25 shadow-xl ring-1 ring-primary/10 animate-in fade-in slide-in-from-bottom-6 duration-700 lg:ml-auto lg:max-w-md">
            <CardContent className="space-y-6 py-6">
              <div className="flex items-center gap-3">
                <div className="grid size-12 min-w-12 place-content-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
                  <HugeiconsIcon icon={TractorIcon} size={24} />
                </div>

                <div>
                  <small className="font-semibold uppercase tracking-[0.16em] text-primary">
                    {t("hero.panelBadge")}
                  </small>
                  <h2 className="mt-1 text-xl">{t("hero.panelTitle")}</h2>
                </div>
              </div>

              <p className="text-sm leading-7 text-muted-foreground">
                {t("hero.panelDescription")}
              </p>

              <div className="space-y-3">
                {heroPanelPoints.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center gap-3 rounded-3xl bg-background/80 px-4 py-3 shadow-sm ring-1 ring-border/70"
                  >
                    <div className="grid size-10 shrink-0 place-content-center rounded-2xl bg-secondary/35 text-secondary-foreground">
                      <HugeiconsIcon icon={item.icon} size={20} />
                    </div>
                    <p className="text-sm font-medium">{item.label}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        <section
          id="provide"
          className="scroll-mt-24 space-y-5 pt-14 sm:pt-16 lg:pt-20"
        >
          <div className="max-w-2xl space-y-2">
            <small className="font-semibold uppercase tracking-[0.16em] text-primary">
              {t("provide.eyebrow")}
            </small>
            <h2 className="text-2xl sm:text-3xl">{t("provide.title")}</h2>
            <p className="text-muted-foreground sm:text-base">
              {t("provide.description")}
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {provideItems.map((item) => (
              <Card key={item.title} className="border border-border/70 bg-background/90 shadow-sm">
                <CardContent className="space-y-4 py-6">
                  <div className="grid size-12 place-content-center rounded-2xl bg-primary/10 text-primary">
                    <HugeiconsIcon icon={item.icon} size={22} />
                  </div>
                  <div className="space-y-2">
                    <h3>{item.title}</h3>
                    <p className="text-muted-foreground">{item.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="space-y-5 pt-14 sm:pt-16 lg:pt-20">
          <div className="max-w-2xl space-y-2">
            <small className="font-semibold uppercase tracking-[0.16em] text-primary">
              {t("help.eyebrow")}
            </small>
            <h2 className="text-2xl sm:text-3xl">{t("help.title")}</h2>
            <p className="text-muted-foreground sm:text-base">
              {t("help.description")}
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {helpItems.map((item) => (
              <div
                key={item.title}
                className="rounded-[2rem] border border-border/70 bg-white/75 p-5 shadow-sm backdrop-blur"
              >
                <div className="grid size-11 place-content-center rounded-2xl bg-secondary/30 text-secondary-foreground">
                  <HugeiconsIcon icon={item.icon} size={21} />
                </div>
                <h3 className="mt-4">{item.title}</h3>
                <p className="mt-2 text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section
          id="free"
          className="scroll-mt-24 pt-14 sm:pt-16 lg:pt-20"
        >
          <Card className="overflow-hidden border border-primary/15 bg-[linear-gradient(135deg,rgba(34,197,94,0.12),rgba(255,255,255,0.96)_42%,rgba(250,204,21,0.16))] shadow-lg">
            <CardContent className="grid gap-6 py-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div className="space-y-3">
                <Badge className="rounded-full px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]">
                  {t("free.badge")}
                </Badge>
                <h2 className="text-2xl sm:text-3xl">{t("free.title")}</h2>
                <p className="text-muted-foreground sm:text-base">
                  {t("free.description")}
                </p>
              </div>

              <div className="grid gap-3">
                {freePoints.map((point) => (
                  <div
                    key={point}
                    className="flex items-center gap-3 rounded-3xl bg-background/85 px-4 py-3 shadow-sm ring-1 ring-border/70"
                  >
                    <div className="grid size-10 shrink-0 place-content-center rounded-2xl bg-primary text-primary-foreground">
                      <HugeiconsIcon icon={Shield01Icon} size={18} />
                    </div>
                    <p className="text-sm font-medium">{point}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        <section
          id="contact"
          className="scroll-mt-24 pt-14 sm:pt-16 lg:pt-20"
        >
          <div className="rounded-[2rem] border border-border/70 bg-background/90 p-6 shadow-sm sm:p-8">
            <div className="max-w-2xl space-y-3">
              <small className="font-semibold uppercase tracking-[0.16em] text-primary">
                {t("contact.eyebrow")}
              </small>
              <h2 className="text-2xl sm:text-3xl">{t("contact.title")}</h2>
              <p className="text-muted-foreground sm:text-base">
                {t("contact.description")}
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild className="h-12 px-6 text-sm font-semibold">
                <a href={whatsappHref} target="_blank" rel="noreferrer">
                  <HugeiconsIcon icon={WhatsappIcon} size={18} />
                  {t("contact.button")}
                </a>
              </Button>

              <p className="text-sm text-muted-foreground">
                {t("contact.note")}
              </p>
            </div>
          </div>
        </section>
      </div>
      <footer className="border-t border-border/60 bg-background/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>Kisan Kalyan</p>
          <div className="flex flex-wrap gap-4">
            <Link
              href={localizePathname("/blogs", appLocale)}
              className="font-medium transition-colors hover:text-foreground"
            >
              {t("nav.blog")}
            </Link>
            <Link
              href={localizePathname("/privacy-policy", appLocale)}
              className="font-medium transition-colors hover:text-foreground"
            >
              {privacyT("title")}
            </Link>
            <Link
              href={localizePathname("/terms-and-conditions", appLocale)}
              className="font-medium transition-colors hover:text-foreground"
            >
              {termsT("title")}
            </Link>
          </div>
        </div>
      </footer>
      <InstallAppFloatingBadge />
    </main>
  );
}
