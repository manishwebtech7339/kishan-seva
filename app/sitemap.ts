import type { MetadataRoute } from "next";

import { dbConnect } from "@/db";
import { ProductModel, ShopModel } from "@/db/schemas";
import { absoluteUrl } from "@/lib/seo";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl("/"),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absoluteUrl("/marketplace"),
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];

  const shopPages: MetadataRoute.Sitemap = shops
    .filter((shop) => shop.slug?.trim())
    .map((shop) => ({
      url: absoluteUrl(`/marketplace/${shop.slug.trim()}`),
      lastModified: shop.updatedAt ?? new Date(),
      changeFrequency: "daily" as const,
      priority: 0.8,
    }));

  const productPages = products
    .map((product): MetadataRoute.Sitemap[number] | null => {
      const shopSlug = shopSlugById.get(product.shopId);

      if (!shopSlug || !product.slug?.trim()) {
        return null;
      }

      return {
        url: absoluteUrl(`/marketplace/${shopSlug}/${product.slug.trim()}`),
        lastModified: product.updatedAt ?? new Date(),
        changeFrequency: "daily" as const,
        priority: 0.7,
      };
    })
    .filter((entry): entry is MetadataRoute.Sitemap[number] => Boolean(entry));

  return [...staticPages, ...shopPages, ...productPages];
}
