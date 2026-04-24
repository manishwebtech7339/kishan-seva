import { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { dbConnect } from "@/db";
import { AuthUserModel } from "@/db/schemas";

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
    return NextResponse.json(
      {
        message: "Shop not found",
      },
      { status: 404 },
    );
  }

  return NextResponse.json({
    shop,
  });
}
