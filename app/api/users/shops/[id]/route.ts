import { NextRequest } from "next/server";
import { z } from "zod/v3";

import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { ShopModel } from "@/db/schemas";
import { errorResponse, successResponse } from "@/lib/common/api-response";
import {
  shopCategoryValues,
  type ShopDto,
  type ShopResponseData,
} from "@/lib/types";

const shopProfileSchema = z.object({
  shopName: z.string().trim().min(2),
  shopAddress: z.string().trim().min(5),
  shopAddressLatitude: z.number().min(-90).max(90).nullable().optional(),
  shopAddressLongitude: z.number().min(-180).max(180).nullable().optional(),
  shopAddressPlaceId: z.string().trim().nullable().optional(),
  categories: z.array(z.enum(shopCategoryValues)).min(1),
  brandingImageUrl: z.string().trim().url().optional().or(z.literal("")),
});

function mapShop(shop: {
  _id?: unknown;
  name?: string | null;
  address?: string | null;
  addressLatitude?: number | null;
  addressLongitude?: number | null;
  addressPlaceId?: string | null;
  categories?: ShopDto["categories"] | null;
  image?: string | null;
}): ShopDto {
  return {
    id: String(shop?._id ?? ""),
    shopName: shop?.name ?? "",
    shopAddress: shop?.address ?? "",
    shopAddressLatitude: shop?.addressLatitude ?? null,
    shopAddressLongitude: shop?.addressLongitude ?? null,
    shopAddressPlaceId: shop?.addressPlaceId ?? null,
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
    updatedShop.address = body.shopAddress;
    updatedShop.addressLatitude = body.shopAddressLatitude ?? null;
    updatedShop.addressLongitude = body.shopAddressLongitude ?? null;
    updatedShop.addressPlaceId = body.shopAddressPlaceId ?? null;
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
