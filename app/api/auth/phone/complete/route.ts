import { APIError, isAPIError } from "better-auth/api";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod/v3";

import { getDb } from "@/db";
import { getAuth } from "@/lib/auth";
import {
  applyAuthResponseHeaders,
  authRoleToUiRole,
  getAuthIdentityFromPhone,
  uiRoleToAuthRole,
} from "@/lib/common/auth";
import { verifyFirebaseIdToken } from "@/lib/common/firebase-token";

const completePhoneAuthSchema = z.object({
  idToken: z.string().min(1),
  role: z.enum(["farmer", "shop"]),
});

export async function POST(request: NextRequest) {
  try {
    const [db, auth] = await Promise.all([getDb(), getAuth()]);
    const body = completePhoneAuthSchema.parse(await request.json());
    const role = uiRoleToAuthRole(body.role);
    const { phoneNumber } = await verifyFirebaseIdToken(body.idToken);
    const { email, password, normalizedPhone } = getAuthIdentityFromPhone(
      phoneNumber,
      role,
    );

    const users = db.collection("user");
    const existingUser = await users.findOne<{ profileCompleted?: boolean }>({
      email,
    });

    const authResponse = existingUser
      ? await auth.api.signInEmail({
          body: {
            email,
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
            role,
            phone: normalizedPhone,
            profileCompleted: false,
          },
          headers: request.headers,
          returnHeaders: true,
        });

    const nextPath = authResponse.response.user.profileCompleted
      ? "/home"
      : `/auth/${authRoleToUiRole(
          authResponse.response.user.role as "farmer" | "seller",
        )}/profile`;

    const response = NextResponse.json({
      nextPath,
      user: authResponse.response.user,
    });

    applyAuthResponseHeaders(authResponse.headers, response);

    return response;
  } catch (error) {
    console.log(error ,"error")
    if (isAPIError(error)) {
      return NextResponse.json(
        {
          message: error.message,
        },
        {
          status: Number(error.status) || 400,
        },
      );
    }

    if (error instanceof APIError) {
      return NextResponse.json(
        {
          message: error.message,
        },
        {
          status: Number(error.status) || 400,
        },
      );
    }

    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Unable to complete auth",
      },
      {
        status: 400,
      },
    );
  }
}
