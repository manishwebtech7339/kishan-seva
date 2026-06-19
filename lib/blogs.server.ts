import "server-only";

import { cache } from "react";
import { readFile } from "node:fs/promises";
import path from "node:path";

import type { AppLocale } from "@/lib/i18n/config";

export type BlogCategory =
  | "farming"
  | "bookkeeping"
  | "inventory"
  | "business"
  | "digital-tools";

type LocalizedBlogSource = {
  file: string;
  slug: string;
};

type BlogManifestEntry = {
  id: string;
  category: BlogCategory;
  publishedAt: string;
  updatedAt?: string;
  locales: Record<AppLocale, LocalizedBlogSource>;
};

export type BlogArticle = {
  id: string;
  locale: AppLocale;
  slug: string;
  alternateSlug: string;
  category: BlogCategory;
  publishedAt: string;
  updatedAt?: string;
  title: string;
  seoTitle: string;
  metaTitle: string;
  description: string;
  keywords: string[];
  summary: string;
  body: string;
  wordCount: number;
  readingMinutes: number;
};

export type BlogFaq = {
  question: string;
  answer: string;
};

const blogManifest: BlogManifestEntry[] = [
  {
    id: "farm-expenses-profit",
    category: "farming",
    publishedAt: "2026-06-19",
    locales: {
      hi: {
        file: "kisan-kheti-kharch-munafa-hi.md",
        slug: "kisan-kheti-kharch-munafa-kaise-track-kare",
      },
      en: {
        file: "kisan-farm-expenses-profit-en.md",
        slug: "how-farmers-track-farm-expenses-profit",
      },
    },
  },
  {
    id: "digital-ledger-shopkeepers",
    category: "bookkeeping",
    publishedAt: "2026-06-19",
    locales: {
      hi: {
        file: "dukandaron-ke-liye-digital-khata-bahi-hi.md",
        slug: "dukandaron-ke-liye-digital-khata-bahi-kyon-zaruri-hai",
      },
      en: {
        file: "why-shopkeepers-need-digital-ledger-en.md",
        slug: "why-shopkeepers-need-digital-ledger",
      },
    },
  },
  {
    id: "small-business-stock-management",
    category: "inventory",
    publishedAt: "2026-06-19",
    locales: {
      hi: {
        file: "chhote-vyapari-stock-management-guide-hi.md",
        slug: "chhote-vyapari-stock-management-guide",
      },
      en: {
        file: "small-business-stock-management-guide-en.md",
        slug: "small-business-stock-management-guide",
      },
    },
  },
  {
    id: "shopkeeper-credit-solution",
    category: "bookkeeping",
    publishedAt: "2026-06-19",
    locales: {
      hi: {
        file: "udhar-dene-wale-dukandaron-ke-liye-digital-samadhan-hi.md",
        slug: "udhar-dene-wale-dukandaron-ke-liye-digital-samadhan",
      },
      en: {
        file: "digital-solution-for-shopkeepers-selling-on-credit-en.md",
        slug: "digital-solution-shopkeepers-selling-on-credit",
      },
    },
  },
  {
    id: "digital-records-farmers",
    category: "farming",
    publishedAt: "2026-06-20",
    locales: {
      hi: {
        file: "kisano-ke-liye-digital-record-ke-fayde-hi.md",
        slug: "kisano-ke-liye-digital-record-rakhne-ke-fayde",
      },
      en: {
        file: "benefits-of-digital-records-for-farmers-en.md",
        slug: "benefits-digital-record-keeping-farmers",
      },
    },
  },
  {
    id: "mobile-stock-management",
    category: "inventory",
    publishedAt: "2026-06-20",
    locales: {
      hi: {
        file: "dukan-ka-stock-mobile-se-manage-kare-hi.md",
        slug: "dukan-ka-stock-mobile-se-kaise-manage-kare",
      },
      en: {
        file: "manage-shop-stock-from-mobile-en.md",
        slug: "manage-shop-stock-from-mobile-phone",
      },
    },
  },
  {
    id: "customer-supplier-accounts",
    category: "bookkeeping",
    publishedAt: "2026-06-20",
    locales: {
      hi: {
        file: "grahak-aur-supplier-ka-hisab-rakhne-ka-tarika-hi.md",
        slug: "grahak-supplier-ka-hisab-rakhne-ka-aasan-tarika",
      },
      en: {
        file: "easy-customer-supplier-account-management-en.md",
        slug: "easy-customer-supplier-account-management",
      },
    },
  },
  {
    id: "village-business-growth",
    category: "business",
    publishedAt: "2026-06-20",
    locales: {
      hi: {
        file: "gaon-ke-chhote-business-ko-badhane-ke-15-tarike-hi.md",
        slug: "gaon-ke-chhote-business-ko-badhane-ke-15-tarike",
      },
      en: {
        file: "15-ways-grow-small-village-business-en.md",
        slug: "15-ways-grow-small-village-business",
      },
    },
  },
  {
    id: "digital-tools-2026",
    category: "digital-tools",
    publishedAt: "2026-06-20",
    locales: {
      hi: {
        file: "2026-chhote-vyapari-digital-tools-hi.md",
        slug: "2026-chhote-vyapari-sabse-zaruri-digital-tools",
      },
      en: {
        file: "essential-digital-tools-small-businesses-2026-en.md",
        slug: "essential-digital-tools-small-businesses-2026",
      },
    },
  },
];

function getAlternateLocale(locale: AppLocale): AppLocale {
  return locale === "hi" ? "en" : "hi";
}

function extractField(markdown: string, labels: string[]) {
  for (const label of labels) {
    const match = markdown.match(
      new RegExp(`^- \\*\\*${escapeRegExp(label)}:\\*\\*\\s*(.+)$`, "m"),
    );

    if (match?.[1]) {
      return match[1].replace(/^`|`$/g, "").trim();
    }
  }

  return "";
}

function extractTitle(markdown: string) {
  const headings = [...markdown.matchAll(/^# (.+)$/gm)];
  return headings.at(1)?.[1]?.trim() ?? headings.at(0)?.[1]?.trim() ?? "";
}

function extractArticleBody(markdown: string) {
  const headings = [...markdown.matchAll(/^# (.+)$/gm)];
  const articleHeading = headings.at(1);

  if (!articleHeading || articleHeading.index === undefined) {
    return markdown.trim();
  }

  return markdown.slice(articleHeading.index).trim();
}

function extractSummary(body: string) {
  const lines = body.split(/\r?\n/);
  const summaryLines: string[] = [];
  let inSummary = false;

  for (const line of lines) {
    if (line.startsWith("> ## ")) {
      inSummary = true;
      continue;
    }

    if (inSummary && line.startsWith(">")) {
      const value = line.replace(/^>\s?/, "").trim();
      if (value) {
        summaryLines.push(value);
      }
      continue;
    }

    if (inSummary && line.trim()) {
      break;
    }
  }

  if (summaryLines.length) {
    return summaryLines.join(" ");
  }

  return body
    .split(/\r?\n/)
    .find((line) => line.trim() && !line.startsWith("#"))
    ?.trim() ?? "";
}

function countWords(value: string) {
  return value
    .replace(/[#>*_`|[\]()]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const loadBlogArticle = cache(
  async (entryId: string, locale: AppLocale): Promise<BlogArticle> => {
    const entry = blogManifest.find((item) => item.id === entryId);

    if (!entry) {
      throw new Error(`Unknown blog entry: ${entryId}`);
    }

    const source = entry.locales[locale];
    const alternateSource = entry.locales[getAlternateLocale(locale)];
    const markdown = await readFile(
      path.join(process.cwd(), "content", "blogs", source.file),
      "utf8",
    );
    const body = extractArticleBody(markdown);
    const wordCount = countWords(body);
    const keywords = extractField(markdown, ["SEO Keywords", "Keywords"])
      .split(",")
      .map((keyword) => keyword.trim())
      .filter(Boolean);

    return {
      id: entry.id,
      locale,
      slug: source.slug,
      alternateSlug: alternateSource.slug,
      category: entry.category,
      publishedAt: entry.publishedAt,
      updatedAt: entry.updatedAt,
      title: extractTitle(markdown),
      seoTitle:
        extractField(markdown, ["SEO Title"]) || extractTitle(markdown),
      metaTitle:
        extractField(markdown, ["Meta Title"]) || extractTitle(markdown),
      description:
        extractField(markdown, ["Meta Description"]) || extractSummary(body),
      keywords,
      summary: extractSummary(body),
      body,
      wordCount,
      readingMinutes: Math.max(1, Math.ceil(wordCount / 220)),
    };
  },
);

export async function getBlogs(locale: AppLocale) {
  const articles = await Promise.all(
    blogManifest.map((entry) => loadBlogArticle(entry.id, locale)),
  );

  return articles.sort(
    (left, right) =>
      Date.parse(right.publishedAt) - Date.parse(left.publishedAt),
  );
}

export async function getBlogBySlug(locale: AppLocale, slug: string) {
  const entry = blogManifest.find(
    (item) => item.locales[locale].slug === slug,
  );

  return entry ? loadBlogArticle(entry.id, locale) : null;
}

export function getBlogStaticParams() {
  return blogManifest.flatMap((entry) =>
    (["hi", "en"] as const).map((locale) => ({
      locale,
      slug: entry.locales[locale].slug,
    })),
  );
}

export function getBlogManifestEntries() {
  return blogManifest;
}

export function getBlogSitemapEntries() {
  return blogManifest.flatMap((entry) =>
    (["hi", "en"] as const).map((locale) => ({
      locale,
      slug: entry.locales[locale].slug,
      lastModified: entry.updatedAt ?? entry.publishedAt,
    })),
  );
}

export function extractBlogFaqs(markdown: string): BlogFaq[] {
  const lines = markdown.split(/\r?\n/);
  const faqs: BlogFaq[] = [];
  let inFaqSection = false;
  let currentQuestion = "";
  let currentAnswer: string[] = [];

  const commit = () => {
    if (currentQuestion && currentAnswer.length) {
      faqs.push({
        question: currentQuestion,
        answer: currentAnswer.join(" ").trim(),
      });
    }
    currentQuestion = "";
    currentAnswer = [];
  };

  for (const line of lines) {
    if (
      /^##\s+/.test(line) &&
      /(FAQs|Frequently asked|अक्सर पूछे)/i.test(line)
    ) {
      inFaqSection = true;
      continue;
    }

    if (inFaqSection && /^##\s+/.test(line)) {
      commit();
      break;
    }

    if (!inFaqSection) {
      continue;
    }

    const question = line.match(/^###\s+(?:\d+\.\s*)?(.+)$/);
    if (question) {
      commit();
      currentQuestion = question[1].trim();
      continue;
    }

    if (currentQuestion && line.trim() && !line.startsWith("#")) {
      currentAnswer.push(line.trim());
    }
  }

  commit();
  return faqs.slice(0, 5);
}
