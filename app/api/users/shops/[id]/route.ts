import { NextRequest } from "next/server";

import { dbConnect } from "@/db";
import { AuthUserModel } from "@/db/schemas";
import { errorResponse, successResponse } from "@/lib/common/api-response";

// GET Shop
export async function GET(
  _request: NextRequest,
  context: RouteContext<"/api/users/shops/[id]">,
) {
  const { id } = await context.params;
  await dbConnect();
  const shop = await AuthUserModel.findOne(
    {
      id,
      role: "seller",
      profileCompleted: true,
    },
  )
    .select("id name phone shopName shopAddress shopCategories shopImage -_id")
    .lean();

  if (!shop) {
    return errorResponse("Shop not found", 404);
  }

  return successResponse({
    shop,
  });
}
