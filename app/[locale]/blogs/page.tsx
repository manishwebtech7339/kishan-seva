import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  ArrowRight01Icon,
  BookOpen01Icon,
  Clock01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import BlogHeader from "@/app/[locale]/blogs/BlogHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getBlogs } from "@/lib/blogs.server";
import { isAppLocale, localizePathname, type AppLocale } from "@/lib/i18n/config";
import {
  buildKeywords,
  getLocalizedAlternates,
  getOpenGraphImage,
  getOpenGraphLocale,
  localizedUrl,
  publicRobots,
} from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale: AppLocale = isAppLocale(localeParam) ? localeParam : "hi";
  const t = await getTranslations({ locale, namespace: "Blog" });
  const title = t("metadataTitle");
  const description = t("metadataDescription");
  const ogImage = getOpenGraphImage(locale, title);

  return {
    title,
    description,
    keywords: buildKeywords(t.raw("keywords") as string[]),
    alternates: getLocalizedAlternates("/blogs", locale),
    robots: publicRobots,
    openGraph: {
      type: "website",
      locale: getOpenGraphLocale(locale),
      url: localizedUrl("/blogs", locale),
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

export default async function BlogsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: localeParam } = await params;
  const locale: AppLocale = isAppLocale(localeParam) ? localeParam : "hi";
  const [blogs, t] = await Promise.all([
    getBlogs(locale),
    getTranslations({ locale, namespace: "Blog" }),
  ]);
  const featured = blogs[0];
  const dateFormatter = new Intl.DateTimeFormat(
    locale === "hi" ? "hi-IN" : "en-IN",
    { dateStyle: "medium" },
  );
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: t("title"),
    description: t("description"),
    url: localizedUrl("/blogs", locale),
    inLanguage: locale,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: blogs.map((blog, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: localizedUrl(`/blogs/${blog.slug}`, locale),
        name: blog.title,
      })),
    },
  };

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,rgba(242,252,236,0.92),rgba(255,255,255,1)_28%,rgba(255,249,232,0.9)_100%)]">
      <BlogHeader locale={locale} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pt-12">
        <section className="max-w-3xl space-y-4">
          <Badge
            variant="secondary"
            className="rounded-full px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]"
          >
            {t("eyebrow")}
          </Badge>
          <h1 className="text-4xl leading-tight sm:text-5xl">{t("title")}</h1>
          <p className="text-base leading-8 text-muted-foreground sm:text-lg">
            {t("description")}
          </p>
        </section>

        {featured ? (
          <Card className="mt-8 border border-primary/15 bg-[linear-gradient(135deg,rgba(34,197,94,0.12),rgba(255,255,255,0.98)_55%,rgba(250,204,21,0.14))] shadow-lg">
            <CardContent className="grid gap-6 py-3 sm:p-7 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
              <div className="space-y-4">
                <Badge>{t("featured")}</Badge>
                <h2 className="text-2xl leading-tight sm:text-3xl">
                  {featured.title}
                </h2>
                <p className="line-clamp-3 text-sm leading-7 text-muted-foreground sm:text-base">
                  {featured.summary}
                </p>
                <Button asChild>
                  <Link href={localizePathname(`/blogs/${featured.slug}`, locale)}>
                    {t("readArticle")}
                    <HugeiconsIcon icon={ArrowRight01Icon} size={17} />
                  </Link>
                </Button>
              </div>
              <div className="grid min-h-48 place-content-center rounded-[2rem] bg-primary/10 text-primary">
                <HugeiconsIcon icon={BookOpen01Icon} size={72} />
              </div>
            </CardContent>
          </Card>
        ) : null}

        <section className="mt-12">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                {t("allArticlesEyebrow")}
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl">{t("allArticles")}</h2>
            </div>
            <p className="text-sm text-muted-foreground">
              {t("articleCount", { count: blogs.length })}
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {blogs.map((blog) => (
              <Card
                key={blog.id}
                className="h-full border border-border/70 bg-background/90 shadow-sm transition-transform hover:-translate-y-1"
              >
                <CardContent className="flex h-full flex-col gap-4 py-2">
                  <div className="flex items-center justify-between gap-3">
                    <Badge variant="outline">
                      {t(`categories.${blog.category}`)}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <HugeiconsIcon icon={Clock01Icon} size={14} />
                      {t("readingTime", { minutes: blog.readingMinutes })}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="line-clamp-3 text-xl leading-snug">
                      {blog.title}
                    </h3>
                    <p className="line-clamp-4 text-sm leading-7 text-muted-foreground">
                      {blog.summary}
                    </p>
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                    <time className="text-xs text-muted-foreground">
                      {dateFormatter.format(new Date(blog.publishedAt))}
                    </time>
                    <Button asChild variant="link" className="px-0">
                      <Link href={localizePathname(`/blogs/${blog.slug}`, locale)}>
                        {t("readMore")}
                        <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
