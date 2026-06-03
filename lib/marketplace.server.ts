import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { dbConnect } from "@/db";
import { BetterAuthUserModel, ProductModel, ShopModel } from "@/db/schemas";
import { getFormattedAddress } from "@/lib/address";
import { marketplaceCacheTags } from "@/lib/cache-tags";
import type {
  MarketplaceLocationParams,
  MarketplacePageResult,
  MarketplaceProductDetails,
  MarketplaceProductListItem,
  MarketplaceQueryParams,
  MarketplaceShopListItem,
} from "@/lib/marketplace";
import { getDocumentSlugPath } from "@/lib/slugs";
import type { AddressDetails, ShopCategory } from "@/lib/types";
import { Types, type PipelineStage } from "mongoose";

type MarketplaceShopRecord = {
  _id: unknown;
  ownerId: string;
  name: string;
  slug: string;
  addressDetails?: AddressDetails | null;
  address?: string | null;
  categories?: ShopCategory[] | null;
  image?: string | null;
  distanceMeters?: number | null;
};

type MarketplaceProductRecord = {
  _id: unknown;
  shopId: string;
  name: string;
  slug: string;
  images?: string[] | null;
  image?: string | null;
  category: string;
  price: number;
  unit: MarketplaceProductListItem["unit"];
  stockQuantity: number;
  description?: string | null;
  customFields?: MarketplaceProductDetails["customFields"] | null;
  createdAt?: Date | null;
  updatedAt?: Date | null;
};

type UserPhoneRecord = {
  _id: unknown;
  phone?: string | null;
};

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

function createShopSearchFilter(searchRegex: RegExp | null) {
  if (!searchRegex) {
    return null;
  }

  return {
    $or: [
      { name: searchRegex },
      { "addressDetails.formattedAddress": searchRegex },
      { "addressDetails.state": searchRegex },
      { "addressDetails.district": searchRegex },
      { "addressDetails.city": searchRegex },
      { address: searchRegex },
      { categories: searchRegex },
    ],
  };
}

function createLocationNearStage(location: MarketplaceLocationParams): PipelineStage.GeoNear {
  return {
    $geoNear: {
      near: {
        type: "Point",
        coordinates: [location.longitude, location.latitude] as [number, number],
      },
      distanceField: "distanceMeters",
      maxDistance: location.radiusKm * 1000,
      spherical: true,
    },
  };
}

function getDistanceKm(distanceMeters?: number | null) {
  if (!Number.isFinite(distanceMeters)) {
    return null;
  }

  return Math.round(((distanceMeters as number) / 1000) * 10) / 10;
}

function shopMatchesSearch(shop: MarketplaceShopRecord, searchRegex: RegExp | null) {
  if (!searchRegex) {
    return false;
  }

  return [
    shop.name,
    shop.address,
    shop.addressDetails?.formattedAddress,
    shop.addressDetails?.state,
    shop.addressDetails?.district,
    shop.addressDetails?.city,
    ...(shop.categories ?? []),
  ].some((value) => Boolean(value && searchRegex.test(value)));
}

function normalizeProductImage(product: { images?: string[] | null; image?: string | null }) {
  const imageUrls =
    product.images?.filter((value): value is string => Boolean(value?.trim())) ?? [];

  if (imageUrls.length > 0) {
    return imageUrls[0] ?? null;
  }

  return product.image?.trim() || null;
}

async function findMarketplaceShopBySlug(shopSlug: string) {
  return ShopModel.findOne({
    slug: shopSlug,
  }).lean<MarketplaceShopRecord | null>();
}

async function findMarketplaceProductBySlug(shopId: string, productSlug: string) {
  return ProductModel.findOne({
    shopId,
    slug: productSlug,
  }).lean<MarketplaceProductRecord | null>();
}

async function getUserPhoneMap(userIds: string[]) {
  const ids = [...new Set(userIds.filter(Boolean))];
  const objectIds = ids
    .filter((id) => Types.ObjectId.isValid(id))
    .map((id) => new Types.ObjectId(id));

  if (objectIds.length === 0) {
    return new Map<string, string>();
  }

  const users = await BetterAuthUserModel.find({
    _id: {
      $in: objectIds,
    },
  })
    .select({ phone: 1 })
    .lean<UserPhoneRecord[]>();

  return new Map(
    users
      .filter((user): user is { _id: unknown; phone: string } =>
        Boolean(user._id && user.phone?.trim()),
      )
      .map((user) => [String(user._id), user.phone]),
  );
}

export async function getMarketplaceShops({
  search, 
  limit,
  offset,
  location,
}: MarketplaceQueryParams): Promise<MarketplacePageResult<MarketplaceShopListItem>> {
  await dbConnect();

  const searchRegex = createRegex(search); 
  const shopSearchFilter = createShopSearchFilter(searchRegex);

  if (location) {
    const nearStage = createLocationNearStage(location);

    if (shopSearchFilter) {
      nearStage.$geoNear = {
        ...nearStage.$geoNear,
        query: shopSearchFilter,
      };
    }

    const shopRecords = await ShopModel.aggregate<
      MarketplaceShopRecord & { distanceMeters?: number }
    >([
      nearStage,
      { $skip: offset },
      { $limit: limit + 1 },
    ]);

    const hasMore = shopRecords.length > limit;
    const items = shopRecords.slice(0, limit).map((shop) => ({
      id: String(shop._id),
      slug: getDocumentSlugPath(shop),
      name: shop.name,
      address: getFormattedAddress(shop.addressDetails, shop.address),
      categories: shop.categories ?? [],
      image: shop.image ?? null,
      contactPhone: null,
      distanceKm: getDistanceKm(shop.distanceMeters),
    }));

    return {
      items,
      hasMore,
    };
  }

  const filters: Record<string, unknown> = {};
  const andFilters: Array<Record<string, unknown>> = [];

  if (shopSearchFilter) {
    andFilters.push(shopSearchFilter);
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
    .lean<MarketplaceShopRecord[]>();

  const hasMore = shopRecords.length > limit;
  const items = shopRecords.slice(0, limit).map((shop) => ({
    id: String(shop._id),
    slug: getDocumentSlugPath(shop),
    name: shop.name,
    address: getFormattedAddress(shop.addressDetails, shop.address),
    categories: shop.categories ?? [],
    image: shop.image ?? null,
    contactPhone: null,
    distanceKm: null,
  }));

  return {
    items,
    hasMore,
  };
}

export async function getMarketplaceProducts({
  search, 
  limit,
  offset,
  location,
}: MarketplaceQueryParams): Promise<MarketplacePageResult<MarketplaceProductListItem>> {
  await dbConnect();

  const searchRegex = createRegex(search); 
  const shopSearchFilter = createShopSearchFilter(searchRegex);

  if (location) {
    const nearbyShopRecords = await ShopModel.aggregate<
      MarketplaceShopRecord & { distanceMeters?: number }
    >([
      createLocationNearStage(location),
      { $limit: 1000 },
      {
        $project: {
          ownerId: 1,
          name: 1,
          slug: 1,
          addressDetails: 1,
          address: 1,
          distanceMeters: 1,
          categories: 1,
        },
      },
    ]);
    const nearbyShopIds = nearbyShopRecords.map((shop) => String(shop._id));

    if (nearbyShopIds.length === 0) {
      return {
        items: [],
        hasMore: false,
      };
    }

    const distanceByShopId = new Map(
      nearbyShopRecords.map((shop) => [
        String(shop._id),
        getDistanceKm(shop.distanceMeters),
      ]),
    );
    const shopMap = new Map(
      nearbyShopRecords.map((shop) => [
        String(shop._id),
        {
          name: shop.name,
          slug: getDocumentSlugPath(shop),
          address: getFormattedAddress(shop.addressDetails, shop.address),
        },
      ]),
    );
    const matchingShopIds = searchRegex
      ? nearbyShopRecords
          .filter((shop) => shopMatchesSearch(shop, searchRegex))
          .map((shop) => String(shop._id))
      : [];
    const filters: Record<string, unknown> = {
      shopId: {
        $in: nearbyShopIds,
      },
    };

    if (searchRegex) {
      const searchFilters: Array<Record<string, unknown>> = [
        { name: searchRegex },
        { category: searchRegex },
        { description: searchRegex },
      ];

      if (matchingShopIds.length > 0) {
        searchFilters.push({
          shopId: {
            $in: matchingShopIds,
          },
        });
      }

      filters.$or = searchFilters;
    }

    const productRecords = await ProductModel.find(filters)
      .sort({ updatedAt: -1, createdAt: -1 })
      .lean<MarketplaceProductRecord[]>();
    const sortedProducts = productRecords.sort((first, second) => {
      const firstDistance = distanceByShopId.get(first.shopId) ?? Number.POSITIVE_INFINITY;
      const secondDistance = distanceByShopId.get(second.shopId) ?? Number.POSITIVE_INFINITY;

      if (firstDistance !== secondDistance) {
        return firstDistance - secondDistance;
      }

      return (
        (second.updatedAt?.getTime() ?? second.createdAt?.getTime() ?? 0) -
        (first.updatedAt?.getTime() ?? first.createdAt?.getTime() ?? 0)
      );
    });
    const pagedProducts = sortedProducts.slice(offset, offset + limit + 1);
    const hasMore = pagedProducts.length > limit;

    return {
      items: pagedProducts.slice(0, limit).map((product) => {
        const shop = shopMap.get(product.shopId);

        return {
          id: String(product._id),
          slug: getDocumentSlugPath(product),
          shopId: product.shopId,
          shopSlug: shop?.slug ?? "",
          shopName: shop?.name ?? "",
          shopAddress: shop?.address ?? "",
          name: product.name,
          image: normalizeProductImage(product),
          category: product.category,
          price: product.price,
          unit: product.unit,
          stockQuantity: product.stockQuantity,
          description: product.description ?? null,
          distanceKm: distanceByShopId.get(product.shopId) ?? null,
        };
      }),
      hasMore,
    };
  }

  const [searchShopIds] = await Promise.all([ 
    searchRegex
      ? ShopModel.find(shopSearchFilter ?? {})
          .select({ _id: 1 })
          .lean<Array<{ _id: unknown }>>()
          .then((shops) => shops.map((shop) => String(shop._id)))
      : Promise.resolve<string[]>([]),
  ]);

  

  const filters: Record<string, unknown> = {};
 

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
    .lean<MarketplaceProductRecord[]>();

  const hasMore = productRecords.length > limit;
  const pagedProducts = productRecords.slice(0, limit);
  const shopIds = [...new Set(pagedProducts.map((product) => product.shopId).filter(Boolean))];
  const shopRecords = await ShopModel.find({
    _id: {
      $in: shopIds,
    },
  })
    .select({ name: 1, slug: 1, addressDetails: 1, address: 1, ownerId: 1 })
    .lean<MarketplaceShopRecord[]>();
  const shopMap = new Map(
    shopRecords.map((shop) => [
      String(shop._id),
      {
        name: shop.name,
        slug: getDocumentSlugPath(shop),
        address: getFormattedAddress(shop.addressDetails, shop.address),
      },
    ]),
  );

  return {
    items: pagedProducts.map((product) => {
      const shop = shopMap.get(product.shopId);

      return {
        id: String(product._id),
        slug: getDocumentSlugPath(product),
        shopId: product.shopId,
        shopSlug: shop?.slug ?? "",
        shopName: shop?.name ?? "",
        shopAddress: shop?.address ?? "",
        name: product.name,
        image: normalizeProductImage(product),
        category: product.category,
        price: product.price,
        unit: product.unit,
        stockQuantity: product.stockQuantity,
        description: product.description ?? null,
        distanceKm: null,
      };
    }),
    hasMore,
  };
}

export async function getMarketplaceShopBySlug(shopIdentifier: string) {
  "use cache";

  cacheLife("hours");
  cacheTag(
    marketplaceCacheTags.all,
    marketplaceCacheTags.shops,
    marketplaceCacheTags.shop(shopIdentifier),
  );
  await dbConnect();

  const shop = await findMarketplaceShopBySlug(shopIdentifier);

  if (!shop) {
    return null;
  }

  return {
    id: String(shop._id),
    slug: getDocumentSlugPath(shop),
    name: shop.name,
    address: getFormattedAddress(shop.addressDetails, shop.address),
    categories: shop.categories ?? [],
    image: shop.image ?? null,
    contactPhone: (await getUserPhoneMap([shop.ownerId])).get(shop.ownerId) ?? null,
    distanceKm: null,
  } satisfies MarketplaceShopListItem;
}

export async function getMarketplaceProductsByShopSlug(shopIdentifier: string) {
  "use cache";

  cacheLife("hours");
  cacheTag(
    marketplaceCacheTags.all,
    marketplaceCacheTags.products,
    marketplaceCacheTags.shop(shopIdentifier),
  );
  await dbConnect();

  const shop = await findMarketplaceShopBySlug(shopIdentifier);

  if (!shop) {
    return [];
  }

  const resolvedShopId = String(shop._id);
  const productRecords = await ProductModel.find({ shopId: resolvedShopId })
    .sort({ updatedAt: -1, createdAt: -1 })
    .lean<MarketplaceProductRecord[]>();

  return productRecords.map((product) => ({
    id: String(product._id),
    slug: getDocumentSlugPath(product),
    shopId: product.shopId,
    shopSlug: getDocumentSlugPath(shop),
    shopName: shop?.name ?? "",
    shopAddress: getFormattedAddress(shop?.addressDetails, shop?.address),
    name: product.name,
    image: normalizeProductImage(product),
    category: product.category,
    price: product.price,
    unit: product.unit,
    stockQuantity: product.stockQuantity,
    description: product.description ?? null,
    distanceKm: null,
  })) satisfies MarketplaceProductListItem[];
}

export async function getLatestProductsByShopSlug(
  shopIdentifier: string,
  excludeProductIdentifier?: string,
  limit = 6,
) {
  "use cache";

  cacheLife("hours");
  cacheTag(
    marketplaceCacheTags.all,
    marketplaceCacheTags.products,
    marketplaceCacheTags.shop(shopIdentifier),
  );
  if (excludeProductIdentifier) {
    cacheTag(marketplaceCacheTags.product(excludeProductIdentifier));
  }
  await dbConnect();

  const shop = await findMarketplaceShopBySlug(shopIdentifier);

  if (!shop) {
    return [];
  }

  const filter: Record<string, unknown> = {
    shopId: String(shop._id),
  };

  if (excludeProductIdentifier) {
    filter.slug = { $ne: excludeProductIdentifier };
  }

  const productRecords = await ProductModel.find(filter)
    .sort({ updatedAt: -1, createdAt: -1 })
    .limit(limit)
    .lean<MarketplaceProductRecord[]>();

  return productRecords.map((product) => ({
    id: String(product._id),
    slug: getDocumentSlugPath(product),
    shopId: product.shopId,
    shopSlug: getDocumentSlugPath(shop),
    shopName: shop?.name ?? "",
    shopAddress: getFormattedAddress(shop?.addressDetails, shop?.address),
    name: product.name,
    image: normalizeProductImage(product),
    category: product.category,
    price: product.price,
    unit: product.unit,
    stockQuantity: product.stockQuantity,
    description: product.description ?? null,
    distanceKm: null,
  })) satisfies MarketplaceProductListItem[];
}

export async function getMarketplaceProductBySlug(
  shopIdentifier: string,
  productIdentifier: string,
) {
  "use cache";

  cacheLife("hours");
  cacheTag(
    marketplaceCacheTags.all,
    marketplaceCacheTags.products,
    marketplaceCacheTags.shop(shopIdentifier),
    marketplaceCacheTags.product(productIdentifier),
  );
  await dbConnect();

  const shop = await findMarketplaceShopBySlug(shopIdentifier);

  if (!shop) {
    return null;
  }

  const product = await findMarketplaceProductBySlug(
    String(shop._id),
    productIdentifier,
  );

  if (!product) {
    return null;
  }

  return {
    id: String(product._id),
    slug: getDocumentSlugPath(product),
    shopId: product.shopId,
    shopSlug: getDocumentSlugPath(shop),
    shopName: shop?.name ?? "",
    shopAddress: getFormattedAddress(shop?.addressDetails, shop?.address),
    name: product.name,
    image: normalizeProductImage(product),
    category: product.category,
    price: product.price,
    unit: product.unit,
    stockQuantity: product.stockQuantity,
    description: product.description ?? null,
    distanceKm: null,
  } satisfies MarketplaceProductListItem;
}

export async function getMarketplaceProductDetailsBySlug(
  shopIdentifier: string,
  productIdentifier: string,
) {
  "use cache";

  cacheLife("hours");
  cacheTag(
    marketplaceCacheTags.all,
    marketplaceCacheTags.products,
    marketplaceCacheTags.shop(shopIdentifier),
    marketplaceCacheTags.product(productIdentifier),
  );
  await dbConnect();

  const shop = await findMarketplaceShopBySlug(shopIdentifier);

  if (!shop) {
    return null;
  }

  const product = await findMarketplaceProductBySlug(
    String(shop._id),
    productIdentifier,
  );

  if (!product) {
    return null;
  }

  const contactPhone = shop
    ? (await getUserPhoneMap([shop.ownerId])).get(shop.ownerId) ?? null
    : null;

  return {
    id: String(product._id),
    slug: getDocumentSlugPath(product),
    shopId: product.shopId,
    shopSlug: getDocumentSlugPath(shop),
    shopName: shop?.name ?? "",
    shopAddress: getFormattedAddress(shop?.addressDetails, shop?.address),
    name: product.name,
    images: product.images ?? [],
    image: product.image ?? null,
    category: product.category,
    price: product.price,
    unit: product.unit,
    stockQuantity: product.stockQuantity,
    description: product.description ?? null,
    customFields: product.customFields ?? [],
    contactPhone,
  } satisfies MarketplaceProductDetails;
}
