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

export function createFarmerProfileSchema(t: TranslationFn) {
  return z.object({
    fullName: commonFieldSchema(t).min(2, { message: t("minName") }),
    location: commonFieldSchema(t).min(2, { message: t("minLocation") }),
    primaryCrop: z.enum(farmerCropValues, {
      required_error: t("selectCrop"),
      invalid_type_error: t("selectCrop"),
    }),
  });
}

export function createShopProfileSchema(t: TranslationFn) {
  return z.object({
    shopName: commonFieldSchema(t).min(2, { message: t("minShopName") }),
    ownerName: commonFieldSchema(t).min(2, { message: t("minName") }),
    shopAddress: commonFieldSchema(t).min(5, { message: t("minAddress") }),
    categories: z
      .array(
        z.enum(shopCategoryValues, {
          invalid_type_error: t("selectCategory"),
        }),
      )
      .min(1, { message: t("selectCategory") }),
    brandingImage: z.any().optional(),
  });
}

export type FarmerProfileFormValues = z.infer<
  ReturnType<typeof createFarmerProfileSchema>
>;

export type ShopProfileFormValues = z.infer<
  ReturnType<typeof createShopProfileSchema>
>;
