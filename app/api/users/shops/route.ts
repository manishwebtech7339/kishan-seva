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
  type ShopsResponseData,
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
      address: body.shopAddress,
      addressLatitude: body.shopAddressLatitude ?? null,
      addressLongitude: body.shopAddressLongitude ?? null,
      addressPlaceId: body.shopAddressPlaceId ?? null,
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
