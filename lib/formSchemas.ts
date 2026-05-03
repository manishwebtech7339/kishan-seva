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

export function createAccountProfileSchema(t: TranslationFn) {
  return z.object({
    fullName: commonFieldSchema(t).min(2, { message: t("minName") }),
    address: commonFieldSchema(t).min(5, { message: t("minAddress") }),
    addressLatitude: z.number().min(-90).max(90).nullable().optional(),
    addressLongitude: z.number().min(-180).max(180).nullable().optional(),
    addressPlaceId: z.string().trim().nullable().optional(),
  });
}

export function createShopSchema(t: TranslationFn) {
  return z.object({
    shopName: commonFieldSchema(t).min(2, { message: t("minShopName") }),
    shopAddress: commonFieldSchema(t).min(5, { message: t("minAddress") }),
    shopAddressLatitude: z.number().min(-90).max(90).nullable().optional(),
    shopAddressLongitude: z.number().min(-180).max(180).nullable().optional(),
    shopAddressPlaceId: z.string().trim().nullable().optional(),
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
      referenceName: optionalTextFieldSchema(t, {
        maxLength: 120,
        maxMessageKey: "maxReferenceName",
      }),
      referencePhone: optionalLocalPhoneNumberSchema(
        t,
        "invalidReferencePhone",
      ),
      note: optionalTextFieldSchema(t, {
        maxLength: 500,
        maxMessageKey: "maxNote",
      }),
    })
    .superRefine((values, ctx) => {
      if (values.scope === "shop" && !values.shopId?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["shopId"],
          message: t("requiredShop"),
        });
      }

      if (values.referencePhone?.trim() && !values.referenceName?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["referenceName"],
          message: t("requiredReferenceName"),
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
