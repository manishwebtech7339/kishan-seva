import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation"; 
import { connection } from "next/server";
import { dbConnect } from "@/db"; 
import {
  getLatestProductsByShopSlug,
  getMarketplaceProductDetailsBySlug,
} from "@/lib/marketplace.server";
import {
  buildKeywords,
  cleanDescription,
  getLocalizedAlternates,
  getLocalizedOgImagePath,
  getOpenGraphLocale,
  localizedUrl,
  privateRobots,
  publicRobots,
  resolveSeoImageUrl,
} from "@/lib/seo";
import type { AppLocale } from "@/lib/i18n/config";
import ProductViewPage from "./ProductViewPage";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ shop: string; product: string }>;
}): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("Metadata");
  const { shop: shopSlug, product: productSlug } = await params;

  await dbConnect();

  const product = await getMarketplaceProductDetailsBySlug(shopSlug, productSlug);

  if (!product) {
    return {
      title: t("marketplaceTitle"),
      description: t("marketplaceDescription"),
      robots: privateRobots,
    };
  }

  const description = cleanDescription(
    product.description?.trim()
      ? product.description
      : product.shopAddress.trim()
        ? t("productDescription", {
            productName: product.name,
            shopName: product.shopName,
            address: product.shopAddress,
          })
        : t("productDescriptionFallback", {
            productName: product.name,
          }),
  );
  const productPath = `/marketplace/${product.shopSlug}/${product.slug}`;
  const productUrl = localizedUrl(productPath, locale as AppLocale);
  const primaryImage = resolveSeoImageUrl(
    product.images[0] ?? product.image,
    getLocalizedOgImagePath(locale),
  );

  return {
    title: product.name,
    description,
    keywords: buildKeywords(
      t.raw("defaultKeywords") as string[],
      t.raw("marketplaceKeywords") as string[],
      [product.name, product.category, product.shopName],
    ),
    alternates: {
      ...getLocalizedAlternates(productPath, locale),
    },
    robots: publicRobots,
    openGraph: {
      type: "website",
      locale: getOpenGraphLocale(locale),
      url: productUrl,
      siteName: t("siteName"),
      title: product.name,
      description,
      images: [
        {
          url: primaryImage,
          width: 1200,
          height: 630,
          alt: product.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description,
      images: [primaryImage],
    },
  };
}

export default async function MarketplaceProductPage({
  params,
}: {
  params: Promise<{ shop: string; product: string }>;
}) {
  await connection();

  const locale = await getLocale();
  const appLocale = locale as AppLocale;
  const t = await getTranslations("Metadata");
  const { shop: shopSlug, product: productSlug } = await params;

  await dbConnect();

  const [product, latestProducts] = await Promise.all([
    getMarketplaceProductDetailsBySlug(shopSlug, productSlug),
    getLatestProductsByShopSlug(shopSlug, productSlug, 6),
  ]);

  if (!product) {
    notFound();
  }
  const description = cleanDescription(
    product.description?.trim()
      ? product.description
      : product.shopAddress.trim()
        ? t("productDescription", {
            productName: product.name,
            shopName: product.shopName,
            address: product.shopAddress,
          })
        : t("productDescriptionFallback", {
            productName: product.name,
          }),
  );
  const productUrl = localizedUrl(
    `/marketplace/${product.shopSlug}/${product.slug}`,
    appLocale,
  );
  const shopUrl = localizedUrl(`/marketplace/${product.shopSlug}`, appLocale);
  const imageUrls =
    product.images.length > 0
      ? product.images.map((image) =>
          resolveSeoImageUrl(image, getLocalizedOgImagePath(locale)),
        )
      : [
          resolveSeoImageUrl(
            product.image,
            getLocalizedOgImagePath(locale),
          ),
        ];
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description,
      image: imageUrls,
      category: product.category,
      sku: product.id,
      brand: {
        "@type": "Brand",
        name: product.shopName,
      },
      offers: {
        "@type": "Offer",
        priceCurrency: "INR",
        price: product.price,
        availability:
          product.stockQuantity > 0
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
        itemCondition: "https://schema.org/NewCondition",
        url: productUrl,
        seller: {
          "@type": "Store",
          name: product.shopName,
          url: shopUrl,
        },
      },
      additionalProperty: product.customFields.map((field) => ({
        "@type": "PropertyValue",
        name: field.name,
        value: field.value,
      })),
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
          name: product.shopName,
          item: shopUrl,
        },
        {
          "@type": "ListItem",
          position: 4,
          name: product.name,
          item: productUrl,
        },
      ],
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
      <ProductViewPage product={product} latestProducts={latestProducts} />
    </>
  );
 
}
