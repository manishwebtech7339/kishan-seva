import { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { getDb } from "@/db";

// GET Shop
export async function GET(
  _request: NextRequest,
  context: RouteContext<"/api/users/shops/[id]">,
) {
  const { id } = await context.params;
  const db = await getDb();
  const shop = await db.collection("user").findOne(
    {
      id,
      role: "seller",
      profileCompleted: true,
    },
    {
      projection: {
        _id: 0,
        id: 1,
        name: 1,
        phone: 1,
        shopName: 1,
        shopAddress: 1,
        shopCategories: 1,
        shopImage: 1,
      },
    },
  );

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
