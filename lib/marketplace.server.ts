import "server-only";

import { Types } from "mongoose";

import { BetterAuthUserModel, ProductModel, ShopModel } from "@/db/schemas";
import { getFormattedAddress } from "@/lib/address";
import type {
  MarketplacePageResult,
  MarketplaceProductDetails,
  MarketplaceProductListItem,
  MarketplaceQueryParams,
  MarketplaceShopListItem,
} from "@/lib/marketplace";
import type { AddressDetails, ShopCategory } from "@/lib/types";

type MarketplaceShopRecord = {
  _id: unknown;
  ownerId: string;
  name: string;
  addressDetails?: AddressDetails | null;
  address?: string | null;
  categories?: ShopCategory[] | null;
  image?: string | null;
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

function normalizeProductImage(product: { images?: string[] | null; image?: string | null }) {
  const imageUrls =
    product.images?.filter((value): value is string => Boolean(value?.trim())) ?? [];

  if (imageUrls.length > 0) {
    return imageUrls[0] ?? null;
  }

  return product.image?.trim() || null;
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
}: MarketplaceQueryParams): Promise<MarketplacePageResult<MarketplaceShopListItem>> {
  const searchRegex = createRegex(search); 
  const filters: Record<string, unknown> = {};
  const andFilters: Array<Record<string, unknown>> = [];

  if (searchRegex) {
    andFilters.push({
      $or: [
        { name: searchRegex },
        { "addressDetails.formattedAddress": searchRegex },
        { "addressDetails.state": searchRegex },
        { "addressDetails.district": searchRegex },
        { "addressDetails.city": searchRegex },
        { address: searchRegex },
        { categories: searchRegex },
      ],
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
    .lean<MarketplaceShopRecord[]>();

  const hasMore = shopRecords.length > limit;
  const items = shopRecords.slice(0, limit).map((shop) => ({
    id: String(shop._id),
    name: shop.name,
    address: getFormattedAddress(shop.addressDetails, shop.address),
    categories: shop.categories ?? [],
    image: shop.image ?? null,
    contactPhone: null,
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
}: MarketplaceQueryParams): Promise<MarketplacePageResult<MarketplaceProductListItem>> {
  const searchRegex = createRegex(search); 

  const [searchShopIds] = await Promise.all([ 
    searchRegex
      ? ShopModel.find({
          $or: [
            { name: searchRegex },
            { "addressDetails.formattedAddress": searchRegex },
            { "addressDetails.state": searchRegex },
            { "addressDetails.district": searchRegex },
            { "addressDetails.city": searchRegex },
            { address: searchRegex },
            { categories: searchRegex },
          ],
        })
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
    .lean();

  const hasMore = productRecords.length > limit;
  const pagedProducts = productRecords.slice(0, limit);
  const shopIds = [...new Set(pagedProducts.map((product) => product.shopId).filter(Boolean))];
  const shopRecords = await ShopModel.find({
    _id: {
      $in: shopIds,
    },
  })
    .select({ name: 1, addressDetails: 1, address: 1, ownerId: 1 })
    .lean<MarketplaceShopRecord[]>();
  const shopMap = new Map(
    shopRecords.map((shop) => [
      String(shop._id),
      {
        name: shop.name,
        address: getFormattedAddress(shop.addressDetails, shop.address),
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
        description: product.description ?? null,
      };
    }),
    hasMore,
  };
}

export async function getMarketplaceShopById(shopId: string) {
  const shop = await ShopModel.findById(shopId).lean<MarketplaceShopRecord | null>();

  if (!shop) {
    return null;
  }

  return {
    id: String(shop._id),
    name: shop.name,
    address: getFormattedAddress(shop.addressDetails, shop.address),
    categories: shop.categories ?? [],
    image: shop.image ?? null,
    contactPhone: (await getUserPhoneMap([shop.ownerId])).get(shop.ownerId) ?? null,
  } satisfies MarketplaceShopListItem;
}

export async function getMarketplaceProductsByShopId(shopId: string) {
  const productRecords = await ProductModel.find({ shopId })
    .sort({ updatedAt: -1, createdAt: -1 })
    .lean();

  const shop = await ShopModel.findById(shopId)
    .select({ name: 1, addressDetails: 1, address: 1, ownerId: 1 })
    .lean<MarketplaceShopRecord | null>();

  return productRecords.map((product) => ({
    id: String(product._id),
    shopId: product.shopId,
    shopName: shop?.name ?? "",
    shopAddress: getFormattedAddress(shop?.addressDetails, shop?.address),
    name: product.name,
    image: normalizeProductImage(product),
    category: product.category,
    price: product.price,
    unit: product.unit,
    stockQuantity: product.stockQuantity,
    description: product.description ?? null,
  })) satisfies MarketplaceProductListItem[];
}

export async function getLatestProductsByShopId(shopId: string, excludeProductId?: string, limit = 6) {
  const filter: Record<string, unknown> = { shopId };
  if (excludeProductId) {
    filter._id = { $ne: excludeProductId };
  }

  const productRecords = await ProductModel.find(filter)
    .sort({ updatedAt: -1, createdAt: -1 })
    .limit(limit)
    .lean();

  const shop = await ShopModel.findById(shopId)
    .select({ name: 1, addressDetails: 1, address: 1, ownerId: 1 })
    .lean<MarketplaceShopRecord | null>();

  return productRecords.map((product) => ({
    id: String(product._id),
    shopId: product.shopId,
    shopName: shop?.name ?? "",
    shopAddress: getFormattedAddress(shop?.addressDetails, shop?.address),
    name: product.name,
    image: normalizeProductImage(product),
    category: product.category,
    price: product.price,
    unit: product.unit,
    stockQuantity: product.stockQuantity,
    description: product.description ?? null,
  })) satisfies MarketplaceProductListItem[];
}

export async function getMarketplaceProductById(shopId: string, productId: string) {
  const product = await ProductModel.findOne({
    _id: productId,
    shopId,
  }).lean();

  if (!product) {
    return null;
  }

  const shop = await ShopModel.findById(shopId)
    .select({ name: 1, addressDetails: 1, address: 1, ownerId: 1 })
    .lean<MarketplaceShopRecord | null>();

  return {
    id: String(product._id),
    shopId: product.shopId,
    shopName: shop?.name ?? "",
    shopAddress: getFormattedAddress(shop?.addressDetails, shop?.address),
    name: product.name,
    image: normalizeProductImage(product),
    category: product.category,
    price: product.price,
    unit: product.unit,
    stockQuantity: product.stockQuantity,
    description: product.description ?? null,
  } satisfies MarketplaceProductListItem;
}

export async function getMarketplaceProductDetailsById(shopId: string, productId: string) {
  const product = await ProductModel.findOne({
    _id: productId,
    shopId,
  }).lean();

  if (!product) {
    return null;
  }

  const shop = await ShopModel.findById(shopId)
    .select({ name: 1, addressDetails: 1, address: 1, ownerId: 1 })
    .lean<MarketplaceShopRecord | null>();
  const contactPhone = shop
    ? (await getUserPhoneMap([shop.ownerId])).get(shop.ownerId) ?? null
    : null;

  return {
    id: String(product._id),
    shopId: product.shopId,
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
