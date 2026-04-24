import { NextRequest } from "next/server";
import { z } from "zod/v3";

import { checkSessionForFarmer } from "@/db/helper";
import { dbConnect } from "@/db";
import { AuthUserModel } from "@/db/schemas";
import { errorResponse, successResponse } from "@/lib/common/api-response";

const farmerProfileSchema = z.object({
  fullName: z.string().trim().min(2),
  location: z.string().trim().min(5),
  primaryCrops: z.array(z.string()).min(1),
});

export async function GET() {
  const session = await checkSessionForFarmer();

  if (!session) {
    return errorResponse("Unauthorized", 401);
  }

  await dbConnect();
  const user = await AuthUserModel.findOne({
    id: session.user.id,
    role: "farmer",
  })
    .select("name location primaryCrops")
    .lean();

  return successResponse({
    profile: {
      fullName: user?.name ?? "",
      location: user?.location ?? "",
      primaryCrops: user?.primaryCrops ?? [],
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const session = await checkSessionForFarmer();

    if (!session) {
      return errorResponse("Unauthorized", 401);
    }

    const body = farmerProfileSchema.parse(await request.json());
    await dbConnect();
    const updatedUser = await AuthUserModel.findOneAndUpdate(
      {
        id: session.user.id,
        role: "farmer",
      },
      {
        $set: {
          name: body.fullName,
          location: body.location,
          primaryCrops: body.primaryCrops,
          profileCompleted: true,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedUser) {
      return errorResponse("Farmer account not found", 404);
    }

    return successResponse();
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Unable to save profile",
      400,
    );
  }
}

export const PUT = POST;
