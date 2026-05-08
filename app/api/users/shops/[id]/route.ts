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

export async function GET(
  _request: NextRequest,
  context: RouteContext<"/api/users/shops/[id]">,
) {
  const session = await checkSession();

  if (!session?.user) {
    return errorResponse("Unauthorized", 401);
  }

  const { id } = await context.params;
  await dbConnect();
  const shop = await ShopModel.findOne({
    _id: id,
    ownerId: session.user.id,
  })
    .lean();

  if (!shop) {
    return errorResponse("Shop not found", 404);
  }

  return successResponse<ShopResponseData>({
    shop: mapShop(shop),
  });
}

export async function PUT(
  request: NextRequest,
  context: RouteContext<"/api/users/shops/[id]">,
) {
  try {
    const session = await checkSession();

    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    const { id } = await context.params;
    const body = shopProfileSchema.parse(await request.json());
    await dbConnect();

    const updatedShop = await ShopModel.findOne({
      _id: id,
      ownerId: session.user.id,
    });

    if (!updatedShop) {
      return errorResponse("Shop not found", 404);
    }

    updatedShop.name = body.shopName;
    updatedShop.addressDetails = buildAddressDetails({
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
    });
    updatedShop.categories = body.categories;
    updatedShop.image = body.brandingImageUrl || null;
    await updatedShop.save();

    return successResponse<ShopResponseData>({
      shop: mapShop(updatedShop.toObject()),
    });
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Unable to update shop",
      400,
    );
  }
}
