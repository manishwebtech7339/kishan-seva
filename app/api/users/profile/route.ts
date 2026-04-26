import { NextRequest } from "next/server";
import { z } from "zod/v3";

import { checkSession } from "@/db/helper";
import { getAuth } from "@/lib/auth";
import { errorResponse, successResponse } from "@/lib/common/api-response";
import { applyAuthResponseHeaders } from "@/lib/common/auth";
import type { AccountProfileResponseData } from "@/lib/types";

const accountProfileSchema = z.object({
  fullName: z.string().trim().min(2),
  address: z.string().trim().min(5),
});

export async function GET() {
  const session = await checkSession();

  if (!session?.user) {
    return errorResponse("Unauthorized", 401);
  }

  return successResponse<AccountProfileResponseData>({
    profile: {
      fullName: session.user.name ?? "",
      address: session.user.address ?? "",
      phone: session.user.phone,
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
    const auth = await getAuth();
    const result = await auth.api.updateUser({
      headers: request.headers,
      body: {
        name: body.fullName,
        address: body.address,
      },
      returnHeaders: true,
    });

    if (!result.response.status) {
      return errorResponse("Unable to save profile", 400);
    }

    const response = successResponse();
    applyAuthResponseHeaders(result.headers, response);

    return response;
  } catch (error) {
    return errorResponse(
      error instanceof Error ? error.message : "Unable to save profile",
      400,
    );
  }
}

export const PUT = POST;
