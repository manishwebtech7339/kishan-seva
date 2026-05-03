import { z } from "zod";

import { ShopModel, ProductModel } from "@/db/schemas";
import type { ProductUnit, ShopCategory } from "@/lib/types";

export const marketplacePageSize = 50;
export const marketplaceTabValues = ["products", "shops"] as const;
export type MarketplaceTab = (typeof marketplaceTabValues)[number];

export type MarketplaceQueryParams = {
  search: string;
  location: string;
  limit: number;
  offset: number;
};

export type MarketplacePageSearchParams = {
  tab: MarketplaceTab;
  search: string;
  location: string;
  productsLimit: number;
  shopsLimit: number;
};

export type MarketplaceShopListItem = {
  id: string;
  name: string;
  address: string;
  categories: ShopCategory[];
  image: string | null;
};

export type MarketplaceProductListItem = {
  id: string;
  shopId: string;
  shopName: string;
  shopAddress: string;
  name: string;
  image: string | null;
  category: string;
  price: number;
  unit: ProductUnit;
  stockQuantity: number;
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
  location: z.string().trim().max(160).catch("").optional(),
  productsLimit: z.coerce.number().int().min(marketplacePageSize).max(500).catch(marketplacePageSize),
  shopsLimit: z.coerce.number().int().min(marketplacePageSize).max(500).catch(marketplacePageSize),
});

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function createRegex(value: string) {
  const normalizedValue = value.trim();

  if (!normalizedValue) {
    return null;
  }

  return new RegExp(escapeRegex(normalizedValue), "i");
}

function normalizeProductImage(product: { images?: string[] | null; image?: string | null }) {
  const imageUrls =
    product.images?.filter((value): value is string => Boolean(value?.trim())) ?? [];

  if (imageUrls.length > 0) {
    return imageUrls[0] ?? null;
  }

  return product.image?.trim() || null;
}

export function parseMarketplaceQueryParams(searchParams: URLSearchParams) {
  const parsed = marketplaceQuerySchema.parse({
    search: searchParams.get("search") ?? "",
    location: searchParams.get("location") ?? "",
    limit: searchParams.get("limit") ?? marketplacePageSize,
    offset: searchParams.get("offset") ?? 0,
  });

  return {
    search: parsed.search ?? "",
    location: parsed.location ?? "",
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
    location: parsed.location ?? "",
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

  if (nextParams.location.trim()) {
    searchParams.set("location", nextParams.location.trim());
  }

  if (nextParams.productsLimit !== marketplacePageSize) {
    searchParams.set("productsLimit", String(nextParams.productsLimit));
  }

  if (nextParams.shopsLimit !== marketplacePageSize) {
    searchParams.set("shopsLimit", String(nextParams.shopsLimit));
  }

  return searchParams.toString();
}

export async function getMarketplaceShops({
  search,
  location,
  limit,
  offset,
}: MarketplaceQueryParams): Promise<MarketplacePageResult<MarketplaceShopListItem>> {
  const searchRegex = createRegex(search);
  const locationRegex = createRegex(location);
  const filters: Record<string, unknown> = {};
  const andFilters: Array<Record<string, unknown>> = [];

  if (searchRegex) {
    andFilters.push({
      $or: [
        { name: searchRegex },
        { address: searchRegex },
        { categories: searchRegex },
      ],
    });
  }

  if (locationRegex) {
    andFilters.push({
      address: locationRegex,
    });
  }

  if (andFilters.length === 1) {
    Object.assign(filters, andFilters[0]);
  } else if (andFilters.length > 1) {
    filters.$and = andFilters;
  }

  const shopRecords = await ShopModel.find(filters)
    .sort({ updatedAt: -1, createdAt: -1 })
    .skip(offset)
    .limit(limit + 1)
    .lean();

  const hasMore = shopRecords.length > limit;
  const items = shopRecords.slice(0, limit).map((shop) => ({
    id: String(shop._id),
    name: shop.name,
    address: shop.address,
    categories: shop.categories ?? [],
    image: shop.image ?? null,
  }));

  return {
    items,
    hasMore,
  };
}

export async function getMarketplaceProducts({
  search,
  location,
  limit,
  offset,
}: MarketplaceQueryParams): Promise<MarketplacePageResult<MarketplaceProductListItem>> {
  const searchRegex = createRegex(search);
  const locationRegex = createRegex(location);

  const [locationShopIds, searchShopIds] = await Promise.all([
    locationRegex
      ? ShopModel.find({
          address: locationRegex,
        })
          .select({ _id: 1 })
          .lean()
          .then((shops) => shops.map((shop) => String(shop._id)))
      : Promise.resolve<string[] | null>(null),
    searchRegex
      ? ShopModel.find({
          $or: [
            { name: searchRegex },
            { address: searchRegex },
            { categories: searchRegex },
          ],
        })
          .select({ _id: 1 })
          .lean()
          .then((shops) => shops.map((shop) => String(shop._id)))
      : Promise.resolve<string[]>([]),
  ]);

  if (locationShopIds && locationShopIds.length === 0) {
    return {
      items: [],
      hasMore: false,
    };
  }

  const filters: Record<string, unknown> = {};

  if (locationShopIds) {
    filters.shopId = {
      $in: locationShopIds,
    };
  }

  if (searchRegex) {
    const searchFilters: Array<Record<string, unknown>> = [
      { name: searchRegex },
      { category: searchRegex },
      { description: searchRegex },
    ];

    if (searchShopIds.length > 0) {
      searchFilters.push({
        shopId: {
          $in: searchShopIds,
        },
      });
    }

    filters.$or = searchFilters;
  }

  const productRecords = await ProductModel.find(filters)
    .sort({ updatedAt: -1, createdAt: -1 })
    .skip(offset)
    .limit(limit + 1)
    .lean();

  const hasMore = productRecords.length > limit;
  const pagedProducts = productRecords.slice(0, limit);
  const shopIds = [...new Set(pagedProducts.map((product) => product.shopId).filter(Boolean))];
  const shopRecords = await ShopModel.find({
    _id: {
      $in: shopIds,
    },
  })
    .select({ name: 1, address: 1 })
    .lean();

  const shopMap = new Map(
    shopRecords.map((shop) => [
      String(shop._id),
      {
        name: shop.name,
        address: shop.address,
      },
    ]),
  );

  return {
    items: pagedProducts.map((product) => {
      const shop = shopMap.get(product.shopId);

      return {
        id: String(product._id),
        shopId: product.shopId,
        shopName: shop?.name ?? "",
        shopAddress: shop?.address ?? "",
        name: product.name,
        image: normalizeProductImage(product),
        category: product.category,
        price: product.price,
        unit: product.unit,
        stockQuantity: product.stockQuantity,
      };
    }),
    hasMore,
  };
}

export async function getMarketplaceShopById(shopId: string) {
  const shop = await ShopModel.findById(shopId).lean();

  if (!shop) {
    return null;
  }

  return {
    id: String(shop._id),
    name: shop.name,
    address: shop.address,
    categories: shop.categories ?? [],
    image: shop.image ?? null,
  } satisfies MarketplaceShopListItem;
}

export async function getMarketplaceProductById(shopId: string, productId: string) {
  const product = await ProductModel.findOne({
    _id: productId,
    shopId,
  }).lean();

  if (!product) {
    return null;
  }

  const shop = await ShopModel.findById(shopId).select({ name: 1, address: 1 }).lean();

  return {
    id: String(product._id),
    shopId: product.shopId,
    shopName: shop?.name ?? "",
    shopAddress: shop?.address ?? "",
    name: product.name,
    image: normalizeProductImage(product),
    category: product.category,
    price: product.price,
    unit: product.unit,
    stockQuantity: product.stockQuantity,
  } satisfies MarketplaceProductListItem;
}
