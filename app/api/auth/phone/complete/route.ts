import { APIError, isAPIError } from "better-auth/api";
import { NextRequest } from "next/server";
import { z } from "zod/v3";

import { dbConnect } from "@/db";
import { AuthUserModel } from "@/db/schemas";
import { getAuth } from "@/lib/auth";
import { errorResponse, successResponse } from "@/lib/common/api-response";
import {
  applyAuthResponseHeaders,
  getAuthIdentityFromPhone,
} from "@/lib/common/auth";
import { verifyFirebaseIdToken } from "@/lib/common/firebase-token";

const completePhoneAuthSchema = z.object({
  idToken: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const [auth] = await Promise.all([getAuth(), dbConnect()]);
    const body = completePhoneAuthSchema.parse(await request.json());
    const { phoneNumber } = await verifyFirebaseIdToken(body.idToken);
    const { email, password, normalizedPhone } =
      getAuthIdentityFromPhone(phoneNumber);

    const existingUser = await AuthUserModel.findOne({
      phone: normalizedPhone,
    })
      .select("email profileCompleted")
      .lean();

    const authResponse = existingUser
      ? await auth.api.signInEmail({
          body: {
            email: existingUser.email,
            password,
          },
          headers: request.headers,
          returnHeaders: true,
        })
      : await auth.api.signUpEmail({
          body: {
            email,
            password,
            name: normalizedPhone,
            phone: normalizedPhone,
            profileCompleted: false,
            address: null,
          },
          headers: request.headers,
          returnHeaders: true,
        });

    const nextPath = authResponse.response.user.profileCompleted
      ? "/home"
      : "/profile?onboarding=true";

    const response = successResponse({
      nextPath,
      user: authResponse.response.user,
    });

    applyAuthResponseHeaders(authResponse.headers, response);

    return response;
  } catch (error) {
    if (isAPIError(error)) {
      return errorResponse(error.message, Number(error.status) || 400);
    }

    if (error instanceof APIError) {
      return errorResponse(error.message, Number(error.status) || 400);
    }

    return errorResponse(
      error instanceof Error ? error.message : "Unable to complete auth",
      400,
    );
  }
}
