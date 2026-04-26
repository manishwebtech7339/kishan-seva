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
  };
};

export type AccountProfileApiResponse = ApiResponse<AccountProfileResponseData>;

export type ShopDto = {
  id: string;
  shopName: string;
  shopAddress: string;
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
