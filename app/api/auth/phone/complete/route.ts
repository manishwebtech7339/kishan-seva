import { APIError, isAPIError } from "better-auth/api";
import { NextRequest } from "next/server";
import { z } from "zod/v3";

import { getAuth } from "@/lib/auth";
import { errorResponse, successResponse } from "@/lib/common/api-response";
import {
  applyAuthResponseHeaders,
  getPostAuthRedirectPath,
  getAuthIdentityFromPhone,
} from "@/lib/common/auth";
import { verifyFirebaseIdToken } from "@/lib/common/firebase-token";

const completePhoneAuthSchema = z.object({
  idToken: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuth();
    const body = completePhoneAuthSchema.parse(await request.json());
    const { phoneNumber } = await verifyFirebaseIdToken(body.idToken);
    const { email, password, normalizedPhone } =
      getAuthIdentityFromPhone(phoneNumber);

    let authResponse;

    try {
      authResponse = await auth.api.signInEmail({
        body: {
          email,
          password,
        },
        headers: request.headers,
        returnHeaders: true,
      });
    } catch (error) {
      if (!isAPIError(error) && !(error instanceof APIError)) {
        throw error;
      }

      const status = Number(error.status) || 400;

      if (status !== 401 && status !== 404) {
        throw error;
      }

      authResponse = await auth.api.signUpEmail({
        body: {
          email,
          password,
          name: normalizedPhone,
          phone: normalizedPhone,
          address: null,
        },
        headers: request.headers,
        returnHeaders: true,
      });
    }

    const nextPath = getPostAuthRedirectPath(authResponse.response.user);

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
