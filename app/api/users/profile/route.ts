import { NextRequest } from "next/server";
import { z } from "zod/v3";

import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { AuthUserModel } from "@/db/schemas";
import { errorResponse, successResponse } from "@/lib/common/api-response";

const accountProfileSchema = z.object({
  fullName: z.string().trim().min(2),
  address: z.string().trim().min(5),
});

export async function GET() {
  const session = await checkSession();

  if (!session?.user) {
    return errorResponse("Unauthorized", 401);
  }

  await dbConnect();
  const user = await AuthUserModel.findOne({
    id: session.user.id,
  })
    .select("name phone address profileCompleted -_id")
    .lean();

  return successResponse({
    profile: {
      fullName: user?.name ?? "",
      address: user?.address ?? "",
      phone: user?.phone ?? session.user.phone,
      profileCompleted: user?.profileCompleted ?? false,
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const session = await checkSession();

    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    const body = accountProfileSchema.parse(await request.json());
    await dbConnect();

    const updatedUser = await AuthUserModel.findOneAndUpdate(
      {
        id: session.user.id,
      },
      {
        $set: {
          name: body.fullName,
          address: body.address,
          profileCompleted: true,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedUser) {
      return errorResponse("User account not found", 404);
    }

    return successResponse({
      profileCompleted: true,
    });
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Unable to save profile",
      400,
    );
  }
}

export const PUT = POST;
