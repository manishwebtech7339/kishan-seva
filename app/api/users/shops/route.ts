import { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod/v3";

import { dbConnect } from "@/db";
import { AuthUserModel } from "@/db/schemas";
import { getAuth, type AuthUser } from "@/lib/auth";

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
    const session = await getSellerSession(request);

    if (!session) {
      return NextResponse.json(
        {
          message: "Unauthorized",
        },
        { status: 401 },
      );
    }

    const user = await AuthUserModel.findOne({
      id: session.user.id,
      role: "seller",
    })
      .select("name shopName shopAddress shopCategories shopImage")
      .lean();

    return NextResponse.json({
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

  return NextResponse.json({
    shops: users,
  });
}
// Create Shop
export async function POST(request: NextRequest) {
  try {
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
      return NextResponse.json(
        {
          message: "Seller account not found",
        },
        {
          status: 404,
        },
      );
    }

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
  const session = await getSellerSession(request);

  if (!session) {
    return NextResponse.json(
      {
        message: "Unauthorized",
      },
      { status: 401 },
    );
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
    return NextResponse.json(
      {
        message: "Seller account not found",
      },
      {
        status: 404,
      },
    );
  }

  return NextResponse.json({
    success: true,
  });
}
