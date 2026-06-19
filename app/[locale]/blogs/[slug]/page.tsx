import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import {
  ArrowRight01Icon,
  Calendar03Icon,
  Clock01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import BlogHeader from "@/app/[locale]/blogs/BlogHeader";
import MarkdownArticle from "@/app/[locale]/blogs/MarkdownArticle";
import PublicShareButton from "@/components/shared/PublicShareButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  extractBlogFaqs,
  getBlogBySlug,
  getBlogs,
  getBlogStaticParams,
} from "@/lib/blogs.server";
import { isAppLocale, localizePathname, type AppLocale } from "@/lib/i18n/config";
import {
  absoluteUrl,
  getOpenGraphImage,
  getOpenGraphLocale,
  localizedUrl,
  publicRobots,
} from "@/lib/seo";

export function generateStaticParams() {
  return getBlogStaticParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: localeParam, slug } = await params;
  if (!isAppLocale(localeParam)) {
    return {};
  }

  const blog = await getBlogBySlug(localeParam, slug);
  if (!blog) {
    return {};
  }

  const alternateLocale: AppLocale = localeParam === "hi" ? "en" : "hi";
  const path = `/blogs/${blog.slug}`;
  const alternatePath = `/blogs/${blog.alternateSlug}`;
  const ogImage = getOpenGraphImage(localeParam, blog.title);

  return {
    title: { absolute: blog.metaTitle },
    description: blog.description,
    keywords: blog.keywords,
    alternates: {
      canonical: localizedUrl(path, localeParam),
      languages: {
        [localeParam]: localizedUrl(path, localeParam),
        [alternateLocale]: localizedUrl(alternatePath, alternateLocale),
        "x-default":
          localeParam === "hi"
            ? localizedUrl(path, "hi")
            : localizedUrl(alternatePath, "hi"),
      },
    },
    robots: publicRobots,
    openGraph: {
      type: "article",
      locale: getOpenGraphLocale(localeParam),
      url: localizedUrl(path, localeParam),
      title: blog.seoTitle,
      description: blog.description,
      publishedTime: blog.publishedAt,
      modifiedTime: blog.updatedAt,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: blog.seoTitle,
      description: blog.description,
      images: [ogImage.url],
    },
  };
}

export default async function BlogDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: localeParam, slug } = await params;
  if (!isAppLocale(localeParam)) {
    notFound();
  }

  const locale = localeParam;
  const blog = await getBlogBySlug(locale, slug);
  if (!blog) {
    notFound();
  }

  const [allBlogs, t] = await Promise.all([
    getBlogs(locale),
    getTranslations({ locale, namespace: "Blog" }),
  ]);
  const alternateLocale: AppLocale = locale === "hi" ? "en" : "hi";
  const alternateHref = localizePathname(
    `/blogs/${blog.alternateSlug}`,
    alternateLocale,
  );
  const relatedBlogs = allBlogs
    .filter((item) => item.id !== blog.id)
    .sort((left, right) =>
      left.category === blog.category && right.category !== blog.category
        ? -1
        : 0,
    )
    .slice(0, 3);
  const faqs = extractBlogFaqs(blog.body);
  const dateFormatter = new Intl.DateTimeFormat(
    locale === "hi" ? "hi-IN" : "en-IN",
    { dateStyle: "long" },
  );
  const articleUrl = localizedUrl(`/blogs/${blog.slug}`, locale);
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: blog.title,
      description: blog.description,
      datePublished: blog.publishedAt,
      dateModified: blog.updatedAt ?? blog.publishedAt,
      inLanguage: locale,
      mainEntityOfPage: articleUrl,
      author: {
        "@type": "Organization",
        name: "Kisan Kalyan",
        url: localizedUrl("/", locale),
      },
      publisher: {
        "@type": "Organization",
        name: "Kisan Kalyan",
        logo: {
          "@type": "ImageObject",
          url: absoluteUrl("/logo.webp"),
        },
      },
    },
    ...(faqs.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((faq) => ({
              "@type": "Question",
              name: faq.question,
              acceptedAnswer: {
                "@type": "Answer",
                text: faq.answer,
              },
            })),
          },
        ]
      : []),
  ];

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,rgba(242,252,236,0.88),rgba(255,255,255,1)_22%,rgba(255,249,232,0.75)_100%)]">
      <BlogHeader
        locale={locale}
        showBack
        alternateHref={alternateHref}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <div className="mx-auto max-w-4xl px-4 pb-16 pt-8 sm:px-6 lg:pt-12">
        <article>
          <header className="space-y-5 border-b border-border/70 pb-8">
            <Badge variant="secondary">
              {t(`categories.${blog.category}`)}
            </Badge>
            <h1 className="text-3xl leading-tight sm:text-5xl">{blog.title}</h1>
            <p className="text-base leading-8 text-muted-foreground sm:text-lg">
              {blog.description}
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <HugeiconsIcon icon={Calendar03Icon} size={17} />
                {dateFormatter.format(new Date(blog.publishedAt))}
              </span>
              <span className="inline-flex items-center gap-2">
                <HugeiconsIcon icon={Clock01Icon} size={17} />
                {t("readingTime", { minutes: blog.readingMinutes })}
              </span>
              <PublicShareButton
                title={blog.title}
                text={blog.description}
                label={t("share")}
                url={articleUrl}
                className="h-8"
              />
            </div>
          </header>

          <div className="pt-3">
            <MarkdownArticle markdown={blog.body} locale={locale} />
          </div>
        </article>

        <Card className="mt-12 border border-primary/15 bg-primary/5 shadow-sm">
          <CardContent className="space-y-4 py-3 sm:p-7">
            <Badge>{t("ctaBadge")}</Badge>
            <h2 className="text-2xl">{t("ctaTitle")}</h2>
            <p className="max-w-2xl leading-7 text-muted-foreground">
              {t("ctaDescription")}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <Link href={localizePathname("/auth/phone", locale)}>
                  {t("startUsing")}
                  <HugeiconsIcon icon={ArrowRight01Icon} size={17} />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href={localizePathname("/blogs", locale)}>
                  {t("viewAll")}
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <section className="mt-12">
          <h2 className="text-2xl">{t("relatedArticles")}</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {relatedBlogs.map((related) => (
              <Card key={related.id} className="border border-border/70 shadow-sm">
                <CardContent className="flex h-full flex-col gap-3 py-2">
                  <Badge variant="outline" className="self-start">
                    {t(`categories.${related.category}`)}
                  </Badge>
                  <h3 className="line-clamp-3 text-base leading-snug">
                    {related.title}
                  </h3>
                  <Button asChild variant="link" className="mt-auto self-start px-0">
                    <Link
                      href={localizePathname(`/blogs/${related.slug}`, locale)}
                    >
                      {t("readMore")}
                      <HugeiconsIcon icon={ArrowRight01Icon} size={16} />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
