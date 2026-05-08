import { NextRequest } from "next/server";
import { z } from "zod/v3";

import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { ShopModel } from "@/db/schemas";
import {
  buildAddressDetails,
  toAddressLocationValue,
} from "@/lib/address";
import { errorResponse, successResponse } from "@/lib/common/api-response";
import {
  type AddressDetails,
  type ShopDto,
  type ShopResponseData,
  type ShopsResponseData,
  shopCategoryValues,
} from "@/lib/types";

const optionalAddressTextSchema = z.string().trim().nullable().optional();

const shopProfileSchema = z.object({
  shopName: z.string().trim().min(2),
  shopAddress: z.string().trim().min(5),
  shopAddressLatitude: z.number().min(-90).max(90).nullable().optional(),
  shopAddressLongitude: z.number().min(-180).max(180).nullable().optional(),
  shopAddressPlaceId: z.string().trim().nullable().optional(),
  shopAddressState: optionalAddressTextSchema,
  shopAddressStateCode: optionalAddressTextSchema,
  shopAddressDistrict: optionalAddressTextSchema,
  shopAddressCity: optionalAddressTextSchema,
  shopAddressPostalCode: optionalAddressTextSchema,
  shopAddressCountry: optionalAddressTextSchema,
  shopAddressCountryCode: optionalAddressTextSchema,
  shopAddressLocality: optionalAddressTextSchema,
  shopAddressSublocality: optionalAddressTextSchema,
  categories: z.array(z.enum(shopCategoryValues)).min(1),
  brandingImageUrl: z.string().trim().url().optional().or(z.literal("")),
});

function mapShop(shop: {
  _id?: unknown;
  name?: string | null;
  addressDetails?: AddressDetails | null;
  address?: string | null;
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
  categories?: ShopDto["categories"] | null;
  image?: string | null;
}): ShopDto {
  const addressValue = toAddressLocationValue({
    ...shop?.addressDetails,
    address: shop?.address ?? null,
    latitude: shop?.addressLatitude ?? null,
    longitude: shop?.addressLongitude ?? null,
    placeId: shop?.addressPlaceId ?? null,
    state: shop?.addressState ?? null,
    stateCode: shop?.addressStateCode ?? null,
    district: shop?.addressDistrict ?? null,
    city: shop?.addressCity ?? null,
    postalCode: shop?.addressPostalCode ?? null,
    country: shop?.addressCountry ?? null,
    countryCode: shop?.addressCountryCode ?? null,
    locality: shop?.addressLocality ?? null,
    sublocality: shop?.addressSublocality ?? null,
  });

  return {
    id: String(shop?._id ?? ""),
    shopName: shop?.name ?? "",
    shopAddress: addressValue.address,
    shopAddressLatitude: addressValue.latitude,
    shopAddressLongitude: addressValue.longitude,
    shopAddressPlaceId: addressValue.placeId,
    shopAddressState: addressValue.state,
    shopAddressStateCode: addressValue.stateCode,
    shopAddressDistrict: addressValue.district,
    shopAddressCity: addressValue.city,
    shopAddressPostalCode: addressValue.postalCode,
    shopAddressCountry: addressValue.country,
    shopAddressCountryCode: addressValue.countryCode,
    shopAddressLocality: addressValue.locality,
    shopAddressSublocality: addressValue.sublocality,
    categories: shop?.categories ?? [],
    brandingImageUrl: shop?.image ?? "",
  };
}

export async function GET() {
  const session = await checkSession();

  if (!session?.user) {
    return errorResponse("Unauthorized", 401);
  }

  await dbConnect();
  const shops = await ShopModel.find({
    ownerId: session.user.id,
  })
    .sort({ updatedAt: -1, createdAt: -1 })
    .lean();

  return successResponse<ShopsResponseData>({
    shops: shops.map(mapShop),
  });
}

export async function POST(request: NextRequest) {
  try {
    const session = await checkSession();

    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    const body = shopProfileSchema.parse(await request.json());
    await dbConnect();
    const shop = await ShopModel.create({
      ownerId: session.user.id,
      name: body.shopName,
      addressDetails: buildAddressDetails({
        address: body.shopAddress,
        latitude: body.shopAddressLatitude ?? null,
        longitude: body.shopAddressLongitude ?? null,
        placeId: body.shopAddressPlaceId ?? null,
        state: body.shopAddressState ?? null,
        stateCode: body.shopAddressStateCode ?? null,
        district: body.shopAddressDistrict ?? null,
        city: body.shopAddressCity ?? null,
        postalCode: body.shopAddressPostalCode ?? null,
        country: body.shopAddressCountry ?? null,
        countryCode: body.shopAddressCountryCode ?? null,
        locality: body.shopAddressLocality ?? null,
        sublocality: body.shopAddressSublocality ?? null,
      }),
      categories: body.categories,
      image: body.brandingImageUrl || null,
    });

    return successResponse<ShopResponseData>(
      {
        shop: mapShop(shop.toObject()),
      },
      "Shop created successfully",
      201,
    );
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Unable to save shop",
      400,
    );
  }
}
