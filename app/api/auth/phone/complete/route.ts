import { APIError, isAPIError } from "better-auth/api";
import { NextRequest } from "next/server";
import { z } from "zod/v3";

import { getAuth } from "@/lib/auth";
import { errorResponse, successResponse } from "@/lib/common/api-response";
import {
  applyAuthResponseHeaders,
  getPostAuthRedirectPath,
  getAuthIdentityFromPhone,
  normalizePhoneNumber,
} from "@/lib/common/auth";
import { verifyFirebaseIdToken } from "@/lib/common/firebase-token";
import {
  checkRequestRateLimit,
  getRequestClientIp,
} from "@/lib/common/request-security";

const completePhoneAuthSchema = z.object({
  idToken: z.string().min(1),
});

const COMPLETE_AUTH_IP_LIMIT = {
  max: 10,
  windowMs: 10 * 60 * 1000,
};

const COMPLETE_AUTH_PHONE_LIMIT = {
  max: 5,
  windowMs: 15 * 60 * 1000,
};

function rateLimitError(message: string, retryAfterSeconds: number) {
  const response = errorResponse(message, 429);
  response.headers.set("retry-after", String(retryAfterSeconds));
  return response;
}

export async function POST(request: NextRequest) {
  try {
    const clientIp = getRequestClientIp(request);
    const ipRateLimit = checkRequestRateLimit(
      `phone-auth-complete:ip:${clientIp}`,
      COMPLETE_AUTH_IP_LIMIT,
    );

    if (!ipRateLimit.allowed) {
      return rateLimitError(
        "Too many OTP verification attempts. Please wait before trying again.",
        ipRateLimit.retryAfterSeconds,
      );
    }

    const auth = await getAuth();
    const body = completePhoneAuthSchema.parse(await request.json());
    const { phoneNumber } = await verifyFirebaseIdToken(body.idToken);
    const { email, password, normalizedPhone } =
      getAuthIdentityFromPhone(phoneNumber);
    const phoneRateLimit = checkRequestRateLimit(
      `phone-auth-complete:phone:${normalizedPhone}`,
      COMPLETE_AUTH_PHONE_LIMIT,
    );

    if (!phoneRateLimit.allowed) {
      return rateLimitError(
        "Too many sign-in attempts for this phone number. Please wait before trying again.",
        phoneRateLimit.retryAfterSeconds,
      );
    }

    const authContext = await auth.$context;
    const existingUser = await authContext.internalAdapter.findUserByEmail(email);

    if (
      existingUser?.user?.phone &&
      normalizePhoneNumber(existingUser.user.phone) !== normalizedPhone
    ) {
      return errorResponse(
        "Account phone data does not match the verified phone number.",
        409,
      );
    }

    const authResponse = existingUser?.user
      ? await auth.api.signInEmail({
        body: {
          email,
          password,
          rememberMe: true,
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
          address: null,
          rememberMe: true,
        },
        headers: request.headers,
        returnHeaders: true,
      });

    const nextPath = await getPostAuthRedirectPath(authResponse.response.user);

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
