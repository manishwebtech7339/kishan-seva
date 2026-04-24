import { NextRequest } from "next/server";
import { z } from "zod/v3";

import { checkSessionForSeller } from "@/db/helper";
import { dbConnect } from "@/db";
import { AuthUserModel } from "@/db/schemas";
import { errorResponse, successResponse } from "@/lib/common/api-response";
import type { AuthUser } from "@/lib/auth";

const shopProfileSchema = z.object({
  shopName: z.string().trim().min(2),
  ownerName: z.string().trim().min(2),
  shopAddress: z.string().trim().min(5),
  categories: z.array(z.string()).min(1),
  brandingImageUrl: z.string().trim().url().optional().or(z.literal("")),
});

function mapSellerProfile(user: Partial<AuthUser> | null | undefined) {
  return {
    shopName: user?.shopName ?? "",
    ownerName: user?.name ?? "",
    shopAddress: user?.shopAddress ?? "",
    categories: user?.shopCategories ?? [],
    brandingImageUrl: user?.shopImage ?? "",
  };
}

// GET Shops
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  await dbConnect();

  if (searchParams.get("mine") === "true") {
    const session = await checkSessionForSeller();

    if (!session) {
      return errorResponse("Unauthorized", 401);
    }

    const user = await AuthUserModel.findOne({
      id: session.user.id,
      role: "seller",
    })
      .select("name shopName shopAddress shopCategories shopImage")
      .lean();

    return successResponse({
      profile: mapSellerProfile(user),
    });
  }

  const users = await AuthUserModel.find({
    role: "seller",
    profileCompleted: true,
  })
    .select("id name phone shopName shopAddress shopCategories shopImage -_id")
    .limit(50)
    .lean();

  return successResponse({
    shops: users,
  });
}
// Create Shop
export async function POST(request: NextRequest) {
  try {
    const session = await checkSessionForSeller();

    if (!session) {
      return errorResponse("Unauthorized", 401);
    }

    const body = shopProfileSchema.parse(await request.json());
    await dbConnect();
    const updatedUser = await AuthUserModel.findOneAndUpdate(
      {
        id: session.user.id,
        role: "seller",
      },
      {
        $set: {
          name: body.ownerName,
          shopName: body.shopName,
          shopAddress: body.shopAddress,
          shopCategories: body.categories,
          shopImage: body.brandingImageUrl || null,
          profileCompleted: true,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedUser) {
      return errorResponse("Seller account not found", 404);
    }

    return successResponse();
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Unable to save shop",
      400,
    );
  }
}
// Update Shop
export const PUT = POST;
// DELETE Shop
export async function DELETE() {
  const session = await checkSessionForSeller();

  if (!session) {
    return errorResponse("Unauthorized", 401);
  }

  await dbConnect();
  const updatedUser = await AuthUserModel.findOneAndUpdate(
    {
      id: session.user.id,
      role: "seller",
    },
    {
      $set: {
        shopName: null,
        shopAddress: null,
        shopCategories: [],
        shopImage: null,
        profileCompleted: false,
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!updatedUser) {
    return errorResponse("Seller account not found", 404);
  }

  return successResponse();
}
