import { z } from "zod";

import type { ProductUnit, ShopCategory } from "@/lib/types";

export const marketplacePageSize = 50;
export const marketplaceDefaultRadiusKm = 25;
export const marketplaceMaxRadiusKm = 100;
export const marketplaceTabValues = ["shops", "products"] as const;
export type MarketplaceTab = (typeof marketplaceTabValues)[number];

export type MarketplaceLocationParams = {
  latitude: number;
  longitude: number;
  radiusKm: number;
  name: string;
};

export type MarketplaceQueryParams = {
  search: string; 
  limit: number;
  offset: number;
  location: MarketplaceLocationParams | null;
};

export type MarketplacePageSearchParams = {
  tab: MarketplaceTab;
  search: string; 
  productsLimit: number;
  shopsLimit: number;
  location: MarketplaceLocationParams | null;
};

export type MarketplaceShopListItem = {
  id: string;
  slug: string;
  name: string;
  address: string;
  categories: ShopCategory[];
  image: string | null;
  contactPhone: string | null;
  distanceKm: number | null;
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
  distanceKm: number | null;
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
  lat: z.coerce.number().min(-90).max(90).catch(Number.NaN).optional(),
  lng: z.coerce.number().min(-180).max(180).catch(Number.NaN).optional(),
  radiusKm: z.coerce
    .number()
    .min(1)
    .max(marketplaceMaxRadiusKm)
    .catch(marketplaceDefaultRadiusKm)
    .optional(),
  locationName: z.string().trim().max(160).catch("").optional(),
  limit: z.coerce.number().int().min(1).max(marketplacePageSize).catch(marketplacePageSize),
  offset: z.coerce.number().int().min(0).catch(0),
});

const marketplacePageSearchParamsSchema = z.object({
  tab: z.enum(marketplaceTabValues).catch("shops").optional(),
  search: z.string().trim().max(100).catch("").optional(), 
  lat: z.coerce.number().min(-90).max(90).catch(Number.NaN).optional(),
  lng: z.coerce.number().min(-180).max(180).catch(Number.NaN).optional(),
  radiusKm: z.coerce
    .number()
    .min(1)
    .max(marketplaceMaxRadiusKm)
    .catch(marketplaceDefaultRadiusKm)
    .optional(),
  locationName: z.string().trim().max(160).catch("").optional(),
  productsLimit: z.coerce.number().int().min(marketplacePageSize).max(500).catch(marketplacePageSize),
  shopsLimit: z.coerce.number().int().min(marketplacePageSize).max(500).catch(marketplacePageSize),
});

function getParsedLocation(
  parsed: {
    lat?: number;
    lng?: number;
    radiusKm?: number;
    locationName?: string;
  },
): MarketplaceLocationParams | null {
  if (!Number.isFinite(parsed.lat) || !Number.isFinite(parsed.lng)) {
    return null;
  }

  return {
    latitude: parsed.lat as number,
    longitude: parsed.lng as number,
    radiusKm: parsed.radiusKm ?? marketplaceDefaultRadiusKm,
    name: parsed.locationName?.trim() ?? "",
  };
}

export function parseMarketplaceQueryParams(searchParams: URLSearchParams) {
  const parsed = marketplaceQuerySchema.parse({
    search: searchParams.get("search") ?? "",
    lat: searchParams.get("lat") ?? undefined,
    lng: searchParams.get("lng") ?? undefined,
    radiusKm: searchParams.get("radiusKm") ?? marketplaceDefaultRadiusKm,
    locationName: searchParams.get("locationName") ?? "",
    limit: searchParams.get("limit") ?? marketplacePageSize,
    offset: searchParams.get("offset") ?? 0,
  });

  return {
    search: parsed.search ?? "", 
    limit: parsed.limit,
    offset: parsed.offset,
    location: getParsedLocation(parsed),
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
    lat: Array.isArray(searchParams.lat) ? searchParams.lat[0] : searchParams.lat,
    lng: Array.isArray(searchParams.lng) ? searchParams.lng[0] : searchParams.lng,
    radiusKm: Array.isArray(searchParams.radiusKm)
      ? searchParams.radiusKm[0]
      : searchParams.radiusKm,
    locationName: Array.isArray(searchParams.locationName)
      ? searchParams.locationName[0]
      : searchParams.locationName,
    productsLimit: Array.isArray(searchParams.productsLimit)
      ? searchParams.productsLimit[0]
      : searchParams.productsLimit,
    shopsLimit: Array.isArray(searchParams.shopsLimit)
      ? searchParams.shopsLimit[0]
      : searchParams.shopsLimit,
  });

  return {
    tab: parsed.tab ?? "shops",
    search: parsed.search ?? "", 
    productsLimit: parsed.productsLimit,
    shopsLimit: parsed.shopsLimit,
    location: getParsedLocation(parsed),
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

  if (nextParams.location) {
    searchParams.set("lat", String(nextParams.location.latitude));
    searchParams.set("lng", String(nextParams.location.longitude));
    searchParams.set("radiusKm", String(nextParams.location.radiusKm));

    if (nextParams.location.name.trim()) {
      searchParams.set("locationName", nextParams.location.name.trim());
    }
  }

  if (nextParams.productsLimit !== marketplacePageSize) {
    searchParams.set("productsLimit", String(nextParams.productsLimit));
  }

  if (nextParams.shopsLimit !== marketplacePageSize) {
    searchParams.set("shopsLimit", String(nextParams.shopsLimit));
  }

  return searchParams.toString();
}
