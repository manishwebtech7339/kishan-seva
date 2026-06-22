import type { ApiResponse } from "@/lib/common/api-response";

export const farmerCropValues = ["wheat", "rice", "corn", "other"] as const;
export type FarmerCrop = (typeof farmerCropValues)[number];

export const shopCategoryValues = [
  "seeds",
  "fertilizer",
  "pesticides",
  "tools",
  "irrigation",
  "machinery",
  "animal-feed",
  "general-store",
  "grocery",
  "clothing",
  "medical",
  "electronics",
  "other",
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
  "clothing",
  "household",
  "education",
  "medical",
  "sale",
  "transport",
  "diesel",
  "repair",
  "other",
] as const;
export type TransactionCategory = (typeof transactionCategoryValues)[number];
export const defaultTransactionCategory: TransactionCategory =
  transactionCategoryValues[0];


  
export type ApiFieldErrors = Record<string, string[] | undefined>;

export type TransactionDetailsDto = {
  id: string;
  amount: number;
  category: TransactionCategory;
  type: TransactionType;
  scope: TransactionScope;
  date: string;
  note: string | null;
  shopId: string | null;
  shopName: string | null;
  contactId: string | null;
  contactName: string | null;
  contactPhone: string | null;
  contactPendingBalance: number | null;
  billImageUrl: string | null;
};

export type AccountProfileResponseData = {
  profile: {
    fullName: string;
    address: string;
    phone: string;
    addressLatitude?: number | null;
    addressLongitude?: number | null;
    addressPlaceId?: string | null;
    addressState?: string | null;
    addressStateCode?: string | null;
    addressDistrict?: string | null;
    addressCity?: string | null;
    addressPostalCode?: string | null;
    addressCountry?: string | null;
    addressCountryCode?: string | null;
    addressLocality?: string | null;
    addressSublocality?: string | null;
  };
};

export type AccountProfileApiResponse = ApiResponse<AccountProfileResponseData>;

export type GeoPoint = {
  type: "Point";
  coordinates: [number, number];
};

export type AddressDetails = {
  formattedAddress: string;
  placeId?: string | null;
  state?: string | null;
  stateCode?: string | null;
  district?: string | null;
  city?: string | null;
  postalCode?: string | null;
  country?: string | null;
  countryCode?: string | null;
  locality?: string | null;
  sublocality?: string | null;
  location?: GeoPoint | null;
};

export type AddressLocationValue = {
  address: string;
  latitude: number | null;
  longitude: number | null;
  placeId: string | null;
  state: string | null;
  stateCode: string | null;
  district: string | null;
  city: string | null;
  postalCode: string | null;
  country: string | null;
  countryCode: string | null;
  locality: string | null;
  sublocality: string | null;
};

export type ShopDto = {
  id: string;
  slug: string;
  shopName: string;
  shopAddress: string;
  shopAddressLatitude?: number | null;
  shopAddressLongitude?: number | null;
  shopAddressPlaceId?: string | null;
  shopAddressState?: string | null;
  shopAddressStateCode?: string | null;
  shopAddressDistrict?: string | null;
  shopAddressCity?: string | null;
  shopAddressPostalCode?: string | null;
  shopAddressCountry?: string | null;
  shopAddressCountryCode?: string | null;
  shopAddressLocality?: string | null;
  shopAddressSublocality?: string | null;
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
  slug: string;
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
  contactId?: string | null;
  transaction: TransactionDetailsDto;
};

export type CreateTransactionApiResponse = ApiResponse<
  CreateTransactionResponseData,
  { fieldErrors?: ApiFieldErrors }
>;

export type ContactDto = {
  id: string;
  name: string;
  phone: string | null;
  notes: string | null;
  totalGiven: number;
  totalReceived: number;
  pendingBalance: number;
  createdAt: string | null;
  updatedAt: string | null;
};

export type ContactResponseData = {
  contact: ContactDto;
};

export type ContactsResponseData = {
  contacts: ContactDto[];
};

export type ContactApiResponse = ApiResponse<
  ContactResponseData,
  { fieldErrors?: ApiFieldErrors }
>;

export type ContactsApiResponse = ApiResponse<ContactsResponseData>;
