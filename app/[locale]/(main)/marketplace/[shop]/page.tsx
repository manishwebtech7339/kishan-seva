import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { dbConnect } from "@/db";
import {
  getMarketplaceProductsByShopSlug,
  getMarketplaceShopBySlug,
} from "@/lib/marketplace.server";
import {
  buildKeywords,
  cleanDescription,
  formatSeoLabel,
  getLocalizedAlternates,
  getLocalizedOgImagePath,
  getOpenGraphLocale,
  localizedUrl,
  privateRobots,
  publicRobots,
  resolveSeoImageUrl,
} from "@/lib/seo";
import type { AppLocale } from "@/lib/i18n/config";

import MarketplaceShopView from "./MarketplaceShopView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ shop: string }>;
}): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("Metadata");
  const { shop: shopSlug } = await params;

  await dbConnect();

  const shop = await getMarketplaceShopBySlug(shopSlug);

  if (!shop) {
    return {
      title: t("marketplaceTitle"),
      description: t("marketplaceDescription"),
      robots: privateRobots,
    };
  }

  const categoryLabels = shop.categories.map(formatSeoLabel);
  const description = cleanDescription(
    shop.address.trim()
      ? t(
          categoryLabels.length > 0
            ? "shopDescription"
            : "shopDescriptionFallback",
          {
            shopName: shop.name,
            categories: categoryLabels.join(", "),
            address: shop.address,
          },
        )
      : t("shopDescriptionFallback", { shopName: shop.name }),
  );
  const shopPath = `/marketplace/${shop.slug}`;
  const shopUrl = localizedUrl(shopPath, locale as AppLocale);
  const imageUrl = resolveSeoImageUrl(
    shop.image,
    getLocalizedOgImagePath(locale),
  );

  return {
    title: shop.name,
    description,
    keywords: buildKeywords(
      t.raw("defaultKeywords") as string[],
      t.raw("marketplaceKeywords") as string[],
      [shop.name, ...categoryLabels],
    ),
    alternates: {
      ...getLocalizedAlternates(shopPath, locale),
    },
    robots: publicRobots,
    openGraph: {
      type: "website",
      locale: getOpenGraphLocale(locale),
      url: shopUrl,
      siteName: t("siteName"),
      title: shop.name,
      description,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: shop.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: shop.name,
      description,
      images: [imageUrl],
    },
  };
}

export default async function MarketplaceShopPage({
  params,
}: {
  params: Promise<{ shop: string }>;
}) {
  await connection();

  const locale = await getLocale();
  const appLocale = locale as AppLocale;
  const t = await getTranslations("Metadata");
  const { shop: shopSlug } = await params;

  await dbConnect();

  const [shop, products] = await Promise.all([
    getMarketplaceShopBySlug(shopSlug),
    getMarketplaceProductsByShopSlug(shopSlug),
  ]);

  if (!shop) {
    notFound();
  }

  const categoryLabels = shop.categories.map(formatSeoLabel);
  const description = cleanDescription(
    shop.address.trim()
      ? t(
          categoryLabels.length > 0
            ? "shopDescription"
            : "shopDescriptionFallback",
          {
            shopName: shop.name,
            categories: categoryLabels.join(", "),
            address: shop.address,
          },
        )
      : t("shopDescriptionFallback", { shopName: shop.name }),
  );
  const shopUrl = localizedUrl(`/marketplace/${shop.slug}`, appLocale);
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Store",
      name: shop.name,
      description,
      url: shopUrl,
      image: [
        resolveSeoImageUrl(shop.image, getLocalizedOgImagePath(locale)),
      ],
      address: shop.address,
      telephone: shop.contactPhone ?? undefined,
      knowsAbout: categoryLabels,
      inLanguage: locale,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: t("siteName"),
          item: localizedUrl("/", appLocale),
        },
        {
          "@type": "ListItem",
          position: 2,
          name: t("marketplaceTitle"),
          item: localizedUrl("/marketplace", appLocale),
        },
        {
          "@type": "ListItem",
          position: 3,
          name: shop.name,
          item: shopUrl,
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `${shop.name} catalog`,
      numberOfItems: products.length,
      itemListElement: products.map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: localizedUrl(`/marketplace/${shop.slug}/${product.slug}`, appLocale),
        name: product.name,
      })),
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData),
        }}
      />
      <MarketplaceShopView shop={shop} products={products} />
    </>
  );
}
