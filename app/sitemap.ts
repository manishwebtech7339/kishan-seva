import type { MetadataRoute } from "next";

import { dbConnect } from "@/db";
import { ProductModel, ShopModel } from "@/db/schemas";
import { getBlogSitemapEntries } from "@/lib/blogs.server";
import { APP_LOCALES } from "@/lib/i18n/config";
import { localizedUrl } from "@/lib/seo";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = APP_LOCALES.flatMap((locale) => [
    {
      url: localizedUrl("/", locale),
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: locale === "hi" ? 1 : 0.95,
    },
    {
      url: localizedUrl("/marketplace", locale),
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: locale === "hi" ? 0.9 : 0.85,
    },
    {
      url: localizedUrl("/blogs", locale),
      lastModified: new Date("2026-06-20"),
      changeFrequency: "weekly" as const,
      priority: locale === "hi" ? 0.85 : 0.8,
    },
  ]);
  const blogPages: MetadataRoute.Sitemap = getBlogSitemapEntries().map(
    (blog) => ({
      url: localizedUrl(`/blogs/${blog.slug}`, blog.locale),
      lastModified: new Date(blog.lastModified),
      changeFrequency: "monthly" as const,
      priority: blog.locale === "hi" ? 0.75 : 0.7,
    }),
  );

  try {
    await dbConnect();

    const [shops, products] = await Promise.all([
      ShopModel.find({})
        .select({ slug: 1, updatedAt: 1 })
        .lean<Array<{ _id: unknown; slug: string; updatedAt?: Date }>>(),
      ProductModel.find({})
        .select({ slug: 1, shopId: 1, updatedAt: 1 })
        .lean<Array<{ slug: string; shopId: string; updatedAt?: Date }>>(),
    ]);

    const shopSlugById = new Map(
      shops.map((shop) => [String(shop._id), shop.slug.trim()] as const),
    );

    const shopPages: MetadataRoute.Sitemap = shops
      .filter((shop) => shop.slug?.trim())
      .flatMap((shop) =>
        APP_LOCALES.map((locale) => ({
          url: localizedUrl(`/marketplace/${shop.slug.trim()}`, locale),
          lastModified: shop.updatedAt ?? new Date(),
          changeFrequency: "daily" as const,
          priority: locale === "hi" ? 0.8 : 0.75,
        })),
      );

    const productPages = products.flatMap((product): MetadataRoute.Sitemap => {
      const shopSlug = shopSlugById.get(product.shopId);

      if (!shopSlug || !product.slug?.trim()) {
        return [];
      }

      return APP_LOCALES.map((locale) => ({
        url: localizedUrl(
          `/marketplace/${shopSlug}/${product.slug.trim()}`,
          locale,
        ),
        lastModified: product.updatedAt ?? new Date(),
        changeFrequency: "daily" as const,
        priority: locale === "hi" ? 0.7 : 0.65,
      }));
    });

    return [...staticPages, ...blogPages, ...shopPages, ...productPages];
  } catch (error) {
    console.error("Failed to load dynamic sitemap entries", error);

    return [...staticPages, ...blogPages];
  }
}
