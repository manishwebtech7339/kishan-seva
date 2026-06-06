import { z } from "zod/v3";
import {
  commonFieldSchema,
  dateFieldSchema,
  localPhoneNumberSchema,
  optionalLocalPhoneNumberSchema,
  optionalTextFieldSchema,
  positiveAmountFieldSchema,
} from "@/lib/formSchemaFunctions";
import {
  maxProductImages,
  productUnitValues,
  shopCategoryValues,
  transactionCategoryValues,
  transactionScopeValues,
  transactionTypeValues,
} from "@/lib/types";

export {
  productUnitValues,
  farmerCropValues,
  shopCategoryValues,
  transactionCategoryValues,
  transactionScopeValues,
  transactionTypeValues,
} from "@/lib/types";

export type {
  FarmerCrop,
  ProductUnit,
  ShopCategory,
  TransactionCategory,
  TransactionScope,
  TransactionType,
} from "@/lib/types";

type TranslationFn = (
  key: string,
  options?: Record<string, string | number>,
) => string;

function createOptionalAddressMetadataShape() {
  const optionalAddressTextSchema = z.string().trim().nullable().optional();

  return {
    state: optionalAddressTextSchema,
    stateCode: optionalAddressTextSchema,
    district: optionalAddressTextSchema,
    city: optionalAddressTextSchema,
    postalCode: optionalAddressTextSchema,
    country: optionalAddressTextSchema,
    countryCode: optionalAddressTextSchema,
    locality: optionalAddressTextSchema,
    sublocality: optionalAddressTextSchema,
  };
}

export function createAccountProfileSchema(t: TranslationFn) {
  const addressMetadata = createOptionalAddressMetadataShape();

  return z.object({
    fullName: commonFieldSchema(t).min(2, { message: t("minName") }),
    address: commonFieldSchema(t).min(5, { message: t("minAddress") }),
    addressLatitude: z.number().min(-90).max(90).nullable().optional(),
    addressLongitude: z.number().min(-180).max(180).nullable().optional(),
    addressPlaceId: z.string().trim().nullable().optional(),
    addressState: addressMetadata.state,
    addressStateCode: addressMetadata.stateCode,
    addressDistrict: addressMetadata.district,
    addressCity: addressMetadata.city,
    addressPostalCode: addressMetadata.postalCode,
    addressCountry: addressMetadata.country,
    addressCountryCode: addressMetadata.countryCode,
    addressLocality: addressMetadata.locality,
    addressSublocality: addressMetadata.sublocality,
  });
}

export function createShopSchema(t: TranslationFn) {
  const addressMetadata = createOptionalAddressMetadataShape();

  return z.object({
    shopName: commonFieldSchema(t).min(2, { message: t("minShopName") }),
    shopAddress: commonFieldSchema(t).min(5, { message: t("minAddress") }),
    shopAddressLatitude: z.number().min(-90).max(90).nullable().optional(),
    shopAddressLongitude: z.number().min(-180).max(180).nullable().optional(),
    shopAddressPlaceId: z.string().trim().nullable().optional(),
    shopAddressState: addressMetadata.state,
    shopAddressStateCode: addressMetadata.stateCode,
    shopAddressDistrict: addressMetadata.district,
    shopAddressCity: addressMetadata.city,
    shopAddressPostalCode: addressMetadata.postalCode,
    shopAddressCountry: addressMetadata.country,
    shopAddressCountryCode: addressMetadata.countryCode,
    shopAddressLocality: addressMetadata.locality,
    shopAddressSublocality: addressMetadata.sublocality,
    categories: z
      .array(
        z.enum(shopCategoryValues, {
          invalid_type_error: t("selectProductType"),
        }),
      )
      .min(1, { message: t("selectProductType") }),
    brandingImage: z.any().optional(),
  });
}

export function createPhoneAuthSchema(t: TranslationFn) {
  return z.object({
    phone: localPhoneNumberSchema(t),
  });
}

export function createProductSchema(t: TranslationFn) {
  return z.object({
    name: commonFieldSchema(t).min(2, { message: t("minName") }),
    images: z
      .array(z.any())
      .max(maxProductImages, {
        message: t("maxProductImages", { count: maxProductImages }),
      })
      .default([]),
    imageUrls: z
      .array(z.string().trim().url())
      .max(maxProductImages, {
        message: t("maxProductImages", { count: maxProductImages }),
      })
      .default([]),
    category: commonFieldSchema(t).min(2, { message: t("minCategory") }),
    price: positiveAmountFieldSchema(t),
    unit: z.enum(productUnitValues, {
      invalid_type_error: t("requiredUnit"),
    }),
    stockQuantity: z.coerce
      .number({
        invalid_type_error: t("invalidStockQuantity"),
      })
      .min(0, {
        message: t("invalidStockQuantity"),
      }),
    description: optionalTextFieldSchema(t, {
      maxLength: 500,
      maxMessageKey: "maxDescription",
    }),
    customFields: z
      .array(
        z.object({
          name: commonFieldSchema(t).max(60, {
            message: t("maxCustomFieldName"),
          }),
          value: commonFieldSchema(t).max(120, {
            message: t("maxCustomFieldValue"),
          }),
        }),
      )
      .default([]),
  });
}

export function createOtpVerificationSchema(t: TranslationFn) {
  return z.object({
    otp: z
      .string()
      .trim()
      .min(1, { message: t("otpRequired") })
      .regex(/^\d{6}$/, { message: t("invalidOtp") }),
  });
}

export function createTransactionSchema(t: TranslationFn) {
  return z
    .object({
      scope: z.enum(transactionScopeValues, {
        invalid_type_error: t("requiredScope"),
      }),
      shopId: z.string().trim().optional(),
      type: z.enum(transactionTypeValues, {
        invalid_type_error: t("requiredType"),
      }),
      amount: positiveAmountFieldSchema(t),
      category: z.enum(transactionCategoryValues, {
        invalid_type_error: t("requiredCategory"),
      }),
      date: dateFieldSchema(t, "requiredDate"),
      customerId: z.string().trim().optional(),
      customerName: optionalTextFieldSchema(t, {
        maxLength: 120,
        maxMessageKey: "maxCustomerName",
      }),
      customerPhone: optionalLocalPhoneNumberSchema(
        t,
        "invalidCustomerPhone",
      ),
      note: optionalTextFieldSchema(t, {
        maxLength: 500,
        maxMessageKey: "maxNote",
      }),
      billImage: z.any().optional(),
      billImageUrl: z
        .string()
        .trim()
        .url({ message: t("invalidBillImageUrl") })
        .optional()
        .or(z.literal("")),
    })
    .superRefine((values, ctx) => {
      if (values.scope === "shop" && !values.shopId?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["shopId"],
          message: t("requiredShop"),
        });
      }

      if (values.customerPhone?.trim() && !values.customerName?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["customerName"],
          message: t("requiredCustomerName"),
        });
      }
    });
}

export type PhoneAuthFormValues = z.infer<ReturnType<typeof createPhoneAuthSchema>>;

export type OtpVerificationFormValues = z.infer<
  ReturnType<typeof createOtpVerificationSchema>
>;

export type AccountProfileFormValues = z.infer<
  ReturnType<typeof createAccountProfileSchema>
>;

export type ShopFormValues = z.infer<
  ReturnType<typeof createShopSchema>
>;

export type ProductFormValues = z.input<
  ReturnType<typeof createProductSchema>
>;

export type TransactionFormValues = z.infer<
  ReturnType<typeof createTransactionSchema>
>;
