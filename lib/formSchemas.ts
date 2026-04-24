import { z } from "zod/v3";
import { commonFieldSchema } from "@/lib/formSchemaFunctions";

export const farmerCropValues = ["wheat", "rice", "corn", "other"] as const;
export const shopCategoryValues = [
  "seeds",
  "fertilizer",
  "tools",
  "irrigation",
] as const;

type TranslationFn = (
  key: string,
  options?: Record<string, string | number>,
) => string;

export function createAccountProfileSchema(t: TranslationFn) {
  return z.object({
    fullName: commonFieldSchema(t).min(2, { message: t("minName") }),
    email: z
      .string()
      .trim()
      .email({ message: t("invalidEmail") })
      .optional()
      .or(z.literal("")),
    address: commonFieldSchema(t).min(5, { message: t("minAddress") }),
  });
}

export function createShopSchema(t: TranslationFn) {
  return z.object({
    shopName: commonFieldSchema(t).min(2, { message: t("minShopName") }),
    shopAddress: commonFieldSchema(t).min(5, { message: t("minAddress") }),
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
    phone: z
      .string()
      .trim()
      .min(1, { message: t("required") })
      .regex(/^\d{10}$/, { message: t("invalidPhone") }),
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
