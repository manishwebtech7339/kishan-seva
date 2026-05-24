import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import Marketplace from "@/app/(main)/marketplace/Marketplace";
import MarketplaceFilters from "@/app/(main)/marketplace/MarketplaceFilters";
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
  absoluteUrl,
  buildKeywords,
  getOpenGraphImage,
  getOpenGraphLocale,
  nonCanonicalRobots,
  publicRobots,
} from "@/lib/seo";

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
    params.tab !== "products" ||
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
      canonical: "/marketplace",
    },
    robots: hasNonCanonicalFilters ? nonCanonicalRobots : publicRobots,
    openGraph: {
      type: "website",
      locale: getOpenGraphLocale(locale),
      url: absoluteUrl("/marketplace"),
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
  return <MarketplacePageContent searchParams={searchParams} />;
}

async function MarketplacePageContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = parseMarketplacePageSearchParams(await searchParams);
  const locale = await getLocale();
  const t = await getTranslations("Marketplace");
  const seoT = await getTranslations("Metadata");
  const isCanonicalMarketplacePage =
    !params.search.trim() &&
    params.tab === "products" &&
    params.productsLimit === marketplacePageSize &&
    params.shopsLimit === marketplacePageSize;

  await dbConnect();

  const [products, shops] = await Promise.all([
    getMarketplaceProducts({
      search: params.search, 
      limit: params.productsLimit,
      offset: 0,
    }),
    getMarketplaceShops({
      search: params.search, 
      limit: params.shopsLimit,
      offset: 0,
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
      ? absoluteUrl("/marketplace")
      : `${absoluteUrl("/marketplace")}?${new URLSearchParams({
          tab: params.tab,
          ...(params.search.trim() ? { search: params.search.trim() } : {}),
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
              url: absoluteUrl(`/marketplace/${shop.slug}`),
              name: shop.name,
            }))
          : products.items.map((product, index) => ({
              "@type": "ListItem",
              position: index + 1,
              url: absoluteUrl(
                `/marketplace/${product.shopSlug}/${product.slug}`,
              ),
              name: product.name,
            })),
    },
    potentialAction: {
      "@type": "SearchAction",
      target: `${absoluteUrl("/marketplace")}?search={search_term_string}`,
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
