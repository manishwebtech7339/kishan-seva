import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { connection } from "next/server";

import Marketplace from "@/app/[locale]/(main)/marketplace/Marketplace";
import MarketplaceFilters from "@/app/[locale]/(main)/marketplace/MarketplaceFilters";
import MobileContainer from "@/components/shared/MobileContainer";
import { dbConnect } from "@/db";
import {
  getMarketplaceProducts,
  getMarketplaceShops,
} from "@/lib/marketplace.server";
import {
  marketplacePageSize,
  parseMarketplacePageSearchParams,
} from "@/lib/marketplace";
import {
  buildKeywords,
  getLocalizedAlternates,
  getOpenGraphImage,
  getOpenGraphLocale,
  localizedUrl,
  nonCanonicalRobots,
  publicRobots,
} from "@/lib/seo";
import type { AppLocale } from "@/lib/i18n/config";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const params = parseMarketplacePageSearchParams(await searchParams);
  const locale = await getLocale();
  const t = await getTranslations("Metadata");
  const query = params.search.trim();
  const hasNonCanonicalFilters =
    Boolean(query) ||
    Boolean(params.location) ||
    params.tab !== "shops" ||
    params.productsLimit !== marketplacePageSize ||
    params.shopsLimit !== marketplacePageSize;
  const title = query
    ? t("marketplaceSearchTitle", { query })
    : t("marketplaceTitle");
  const description = query
    ? t("marketplaceSearchDescription", { query })
    : t("marketplaceDescription");
  const ogImage = getOpenGraphImage(locale, title);

  return {
    title,
    description,
    keywords: buildKeywords(
      t.raw("defaultKeywords") as string[],
      t.raw("marketplaceKeywords") as string[],
      query ? [query] : [],
    ),
    alternates: {
      ...getLocalizedAlternates("/marketplace", locale),
    },
    robots: hasNonCanonicalFilters ? nonCanonicalRobots : publicRobots,
    openGraph: {
      type: "website",
      locale: getOpenGraphLocale(locale),
      url: localizedUrl("/marketplace", locale as AppLocale),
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

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();

  return <MarketplacePageContent searchParams={searchParams} />;
}

async function MarketplacePageContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = parseMarketplacePageSearchParams(await searchParams);
  const locale = await getLocale();
  const appLocale = locale as AppLocale;
  const t = await getTranslations("Marketplace");
  const seoT = await getTranslations("Metadata");
  const isCanonicalMarketplacePage =
    !params.search.trim() &&
    !params.location &&
    params.tab === "shops" &&
    params.productsLimit === marketplacePageSize &&
    params.shopsLimit === marketplacePageSize;

  await dbConnect();

  const [products, shops] = await Promise.all([
    getMarketplaceProducts({
      search: params.search, 
      limit: params.productsLimit,
      offset: 0,
      location: params.location,
    }),
    getMarketplaceShops({
      search: params.search, 
      limit: params.shopsLimit,
      offset: 0,
      location: params.location,
    }),
  ]);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: params.search.trim()
      ? seoT("marketplaceSearchTitle", { query: params.search.trim() })
      : seoT("marketplaceTitle"),
    description: params.search.trim()
      ? seoT("marketplaceSearchDescription", { query: params.search.trim() })
      : seoT("marketplaceDescription"),
    url: isCanonicalMarketplacePage
      ? localizedUrl("/marketplace", appLocale)
      : `${localizedUrl("/marketplace", appLocale)}?${new URLSearchParams({
          tab: params.tab,
          ...(params.search.trim() ? { search: params.search.trim() } : {}),
          ...(params.location
            ? {
                lat: String(params.location.latitude),
                lng: String(params.location.longitude),
                radiusKm: String(params.location.radiusKm),
              }
            : {}),
        }).toString()}`,
    inLanguage: locale,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems:
        params.tab === "shops" ? shops.items.length : products.items.length,
      itemListElement:
        params.tab === "shops"
          ? shops.items.map((shop, index) => ({
              "@type": "ListItem",
              position: index + 1,
              url: localizedUrl(`/marketplace/${shop.slug}`, appLocale),
              name: shop.name,
            }))
          : products.items.map((product, index) => ({
              "@type": "ListItem",
              position: index + 1,
              url: localizedUrl(
                `/marketplace/${product.shopSlug}/${product.slug}`,
                appLocale,
              ),
              name: product.name,
            })),
    },
    potentialAction: {
      "@type": "SearchAction",
      target: `${localizedUrl("/marketplace", appLocale)}?search={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <MobileContainer
      contentClassName="bg-background pb-5"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData),
        }}
      />
      <div className="flex flex-1 flex-col gap-5">
        <section className="space-y-4">
          <div className="space-y-1 px-1 sr-only">
            <h1>{t("title")}</h1>
            <p className="text-muted-foreground">{t("description")}</p>
          </div>

          <MarketplaceFilters
            search={params.search} 
            activeTab={params.tab}
            location={params.location}
          />
        </section>

        <Marketplace
          activeTab={params.tab}
          params={params}
          products={products}
          shops={shops}
        />
      </div>
    </MobileContainer>
  );
}
