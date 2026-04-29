import { NextRequest } from "next/server";
import { z } from "zod/v3";

import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { NotificationDeviceModel } from "@/db/schemas";
import { errorResponse, successResponse } from "@/lib/common/api-response";

const notificationDeviceSchema = z.object({
  token: z.string().trim().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const session = await checkSession();

    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    const body = notificationDeviceSchema.parse(await request.json());

    await dbConnect();

    await NotificationDeviceModel.findOneAndUpdate(
      {
        token: body.token,
      },
      {
        userId: session.user.id,
        token: body.token,
        platform: "web",
        userAgent: request.headers.get("user-agent"),
        isActive: true,
        lastSeenAt: new Date(),
      },
      {
        returnDocument: "after",
        upsert: true,
        setDefaultsOnInsert: true,
      },
    );

    return successResponse();
  } catch (error) {
    return errorResponse(
      error instanceof Error
        ? error.message
        : "Unable to save notification device",
      400,
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await checkSession();

    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    const body = notificationDeviceSchema.parse(await request.json());

    await dbConnect();

    await NotificationDeviceModel.deleteOne({
      userId: session.user.id,
      token: body.token,
    });

    return successResponse();
  } catch (error) {
    return errorResponse(
      error instanceof Error
        ? error.message
        : "Unable to remove notification device",
      400,
    );
  }
}
