import type { ApiResponse } from "@/lib/common/api-response";

export const farmerCropValues = ["wheat", "rice", "corn", "other"] as const;
export type FarmerCrop = (typeof farmerCropValues)[number];

export const shopCategoryValues = [
  "seeds",
  "fertilizer",
  "tools",
  "irrigation",
] as const;
export type ShopCategory = (typeof shopCategoryValues)[number];
export const defaultShopCategory: ShopCategory = shopCategoryValues[0];

export const productUnitValues = [
  "kg",
  "g",
  "liter",
  "ml",
  "packet",
  "piece",
  "bag",
  "box",
  "quintal",
] as const;
export type ProductUnit = (typeof productUnitValues)[number];
export const defaultProductUnit: ProductUnit = productUnitValues[0];
export const productLowStockThreshold = 10;
export const maxProductImages = 5;

export const transactionScopeValues = ["personal", "shop"] as const;
export type TransactionScope = (typeof transactionScopeValues)[number];

export const transactionTypeValues = ["income", "expense"] as const;
export type TransactionType = (typeof transactionTypeValues)[number];

export const transactionCategoryValues = [
  "seeds",
  "fertilizer",
  "food",
  "medical",
  "sale",
  "diesel",
  "repair",
  "other",
] as const;
export type TransactionCategory = (typeof transactionCategoryValues)[number];
export const defaultTransactionCategory: TransactionCategory =
  transactionCategoryValues[0];


  
export type ApiFieldErrors = Record<string, string[] | undefined>;

export type AccountProfileResponseData = {
  profile: {
    fullName: string;
    address: string;
    phone: string;
    addressLatitude?: number | null;
    addressLongitude?: number | null;
    addressPlaceId?: string | null;
  };
};

export type AccountProfileApiResponse = ApiResponse<AccountProfileResponseData>;

export type ShopDto = {
  id: string;
  shopName: string;
  shopAddress: string;
  shopAddressLatitude?: number | null;
  shopAddressLongitude?: number | null;
  shopAddressPlaceId?: string | null;
  categories: ShopCategory[];
  brandingImageUrl: string;
};

export type ShopResponseData = {
  shop: ShopDto;
};

export type ShopsResponseData = {
  shops: ShopDto[];
};

export type ShopApiResponse = ApiResponse<ShopResponseData>;
export type ShopsApiResponse = ApiResponse<ShopsResponseData>;

export type ProductCustomFieldDto = {
  name: string;
  value: string;
};

export type ProductDto = {
  id: string;
  shopId: string;
  name: string;
  imageUrl: string;
  imageUrls: string[];
  category: string;
  price: number;
  unit: ProductUnit;
  stockQuantity: number;
  description: string;
  customFields: ProductCustomFieldDto[];
  createdAt: string;
  updatedAt: string;
};

export type ProductResponseData = {
  product: ProductDto;
};

export type ProductsResponseData = {
  products: ProductDto[];
};

export type ProductApiResponse = ApiResponse<
  ProductResponseData,
  { fieldErrors?: ApiFieldErrors }
>;

export type ProductsApiResponse = ApiResponse<ProductsResponseData>;

export type UploadResponseData = {
  url: string;
  fileId?: string;
  thumbnailUrl?: string;
};

export type UploadApiResponse = ApiResponse<UploadResponseData>;

export type CreateTransactionResponseData = {
  transactionId: string;
};

export type CreateTransactionApiResponse = ApiResponse<
  CreateTransactionResponseData,
  { fieldErrors?: ApiFieldErrors }
>;
