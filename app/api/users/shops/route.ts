import { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod/v3";

import { getDb } from "@/db";
import { getAuth } from "@/lib/auth";

const shopProfileSchema = z.object({
  shopName: z.string().trim().min(2),
  ownerName: z.string().trim().min(2),
  shopAddress: z.string().trim().min(5),
  categories: z.array(z.string()).min(1),
  brandingImageUrl: z.string().trim().url().optional().or(z.literal("")),
});

async function getSellerSession(request: NextRequest) {
  const auth = await getAuth();
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session?.user) {
    return null;
  }

  if (session.user.role !== "seller") {
    throw new Error("Only seller accounts can access this route");
  }

  return session;
}

// GET Shops
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  if (searchParams.get("mine") === "true") {
    const session = await getSellerSession(request);

    if (!session) {
      return NextResponse.json(
        {
          message: "Unauthorized",
        },
        { status: 401 },
      );
    }

    return NextResponse.json({
      profile: {
        shopName: session.user.shopName ?? "",
        ownerName: session.user.name ?? "",
        shopAddress: session.user.shopAddress ?? "",
        categories: session.user.shopCategories ?? [],
        brandingImageUrl: session.user.shopImage ?? "",
      },
    });
  }

  const db = await getDb();
  const users = await db
    .collection("user")
    .find({
      role: "seller",
      profileCompleted: true,
    })
    .project({
      _id: 0,
      id: 1,
      name: 1,
      phone: 1,
      shopName: 1,
      shopAddress: 1,
      shopCategories: 1,
      shopImage: 1,
    })
    .limit(50)
    .toArray();

  return NextResponse.json({
    shops: users,
  });
}
// Create Shop
export async function POST(request: NextRequest) {
  try {
    const auth = await getAuth();
    const session = await getSellerSession(request);

    if (!session) {
      return NextResponse.json(
        {
          message: "Unauthorized",
        },
        { status: 401 },
      );
    }

    const body = shopProfileSchema.parse(await request.json());
    await auth.api.updateUser({
      headers: request.headers,
      body: {
        name: body.ownerName,
        shopName: body.shopName,
        shopAddress: body.shopAddress,
        shopCategories: body.categories,
        shopImage: body.brandingImageUrl || null,
        profileCompleted: true,
      },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Unable to save shop",
      },
      {
        status: 400,
      },
    );
  }
}
// Update Shop
export const PUT = POST;
// DELETE Shop
export async function DELETE(request: NextRequest) {
  const auth = await getAuth();
  const session = await getSellerSession(request);

  if (!session) {
    return NextResponse.json(
      {
        message: "Unauthorized",
      },
      { status: 401 },
    );
  }

  await auth.api.updateUser({
    headers: request.headers,
    body: {
      shopName: null,
      shopAddress: null,
      shopCategories: [],
      shopImage: null,
      profileCompleted: false,
    },
  });

  return NextResponse.json({
    success: true,
  });
}
