import { z } from "zod";

import type { ProductUnit, ShopCategory } from "@/lib/types";

export const marketplacePageSize = 50;
export const marketplaceTabValues = ["products", "shops"] as const;
export type MarketplaceTab = (typeof marketplaceTabValues)[number];

export type MarketplaceQueryParams = {
  search: string; 
  limit: number;
  offset: number;
};

export type MarketplacePageSearchParams = {
  tab: MarketplaceTab;
  search: string; 
  productsLimit: number;
  shopsLimit: number;
};

export type MarketplaceShopListItem = {
  id: string;
  slug: string;
  name: string;
  address: string;
  categories: ShopCategory[];
  image: string | null;
  contactPhone: string | null;
};

export type MarketplaceProductListItem = {
  id: string;
  slug: string;
  shopId: string;
  shopSlug: string;
  shopName: string;
  shopAddress: string;
  name: string;
  image: string | null;
  category: string;
  price: number;
  unit: ProductUnit;
  stockQuantity: number;
  description: string | null;
};

export type MarketplaceProductDetails = {
  id: string;
  slug: string;
  shopId: string;
  shopSlug: string;
  shopName: string;
  shopAddress: string;
  name: string;
  images: string[];
  image: string | null;
  category: string;
  price: number;
  unit: ProductUnit;
  stockQuantity: number;
  description: string | null;
  customFields: { name: string; value: string }[];
  contactPhone: string | null;
};

export type MarketplacePageResult<T> = {
  items: T[];
  hasMore: boolean;
};

const marketplaceQuerySchema = z.object({
  search: z.string().trim().max(100).catch("").optional(),
  location: z.string().trim().max(160).catch("").optional(),
  limit: z.coerce.number().int().min(1).max(marketplacePageSize).catch(marketplacePageSize),
  offset: z.coerce.number().int().min(0).catch(0),
});

const marketplacePageSearchParamsSchema = z.object({
  tab: z.enum(marketplaceTabValues).catch("products").optional(),
  search: z.string().trim().max(100).catch("").optional(), 
  productsLimit: z.coerce.number().int().min(marketplacePageSize).max(500).catch(marketplacePageSize),
  shopsLimit: z.coerce.number().int().min(marketplacePageSize).max(500).catch(marketplacePageSize),
});

export function parseMarketplaceQueryParams(searchParams: URLSearchParams) {
  const parsed = marketplaceQuerySchema.parse({
    search: searchParams.get("search") ?? "",
    location: searchParams.get("location") ?? "",
    limit: searchParams.get("limit") ?? marketplacePageSize,
    offset: searchParams.get("offset") ?? 0,
  });

  return {
    search: parsed.search ?? "", 
    limit: parsed.limit,
    offset: parsed.offset,
  } satisfies MarketplaceQueryParams;
}

export function parseMarketplacePageSearchParams(
  searchParams: Record<string, string | string[] | undefined>,
) {
  const parsed = marketplacePageSearchParamsSchema.parse({
    tab: Array.isArray(searchParams.tab) ? searchParams.tab[0] : searchParams.tab,
    search: Array.isArray(searchParams.search) ? searchParams.search[0] : searchParams.search,
    location: Array.isArray(searchParams.location)
      ? searchParams.location[0]
      : searchParams.location,
    productsLimit: Array.isArray(searchParams.productsLimit)
      ? searchParams.productsLimit[0]
      : searchParams.productsLimit,
    shopsLimit: Array.isArray(searchParams.shopsLimit)
      ? searchParams.shopsLimit[0]
      : searchParams.shopsLimit,
  });

  return {
    tab: parsed.tab ?? "products",
    search: parsed.search ?? "", 
    productsLimit: parsed.productsLimit,
    shopsLimit: parsed.shopsLimit,
  } satisfies MarketplacePageSearchParams;
}

export function createMarketplaceQueryString(
  params: MarketplacePageSearchParams,
  overrides: Partial<MarketplacePageSearchParams> = {},
) {
  const nextParams = {
    ...params,
    ...overrides,
  };
  const searchParams = new URLSearchParams();

  searchParams.set("tab", nextParams.tab);

  if (nextParams.search.trim()) {
    searchParams.set("search", nextParams.search.trim());
  }

  if (nextParams.productsLimit !== marketplacePageSize) {
    searchParams.set("productsLimit", String(nextParams.productsLimit));
  }

  if (nextParams.shopsLimit !== marketplacePageSize) {
    searchParams.set("shopsLimit", String(nextParams.shopsLimit));
  }

  return searchParams.toString();
}
