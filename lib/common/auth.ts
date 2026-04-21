import { createHash } from "crypto";
import { NextResponse } from "next/server";

export const authRoleValues = ["farmer", "seller"] as const;
export type AuthRole = (typeof authRoleValues)[number];

export const uiRoleValues = ["farmer", "shop"] as const;
export type UiRole = (typeof uiRoleValues)[number];

export function uiRoleToAuthRole(role: UiRole): AuthRole {
  return role === "shop" ? "seller" : "farmer";
}

export function authRoleToUiRole(role: AuthRole): UiRole {
  return role === "seller" ? "shop" : "farmer";
}

export function normalizePhoneNumber(input: string) {
  const digits = input.replace(/\D/g, "");

  if (digits.length === 10) {
    return `+91${digits}`;
  }

  if (digits.length === 12 && digits.startsWith("91")) {
    return `+${digits}`;
  }

  if (digits.length === 13 && input.startsWith("+91")) {
    return `+${digits}`;
  }

  throw new Error("Invalid phone number");
}

export function getAuthIdentityFromPhone(phoneNumber: string, role: AuthRole) {
  const normalizedPhone = normalizePhoneNumber(phoneNumber);
  const localPhone = normalizedPhone.replace(/\D/g, "");
  const email = `${role}.${localPhone}@phone.kishanseva.local`;
  const secret = process.env.BETTER_AUTH_SECRET ?? "kishan-seva-auth";
  const password = createHash("sha256")
    .update(`${secret}:${role}:${localPhone}`)
    .digest("hex");

  return {
    email,
    password,
    normalizedPhone,
  };
}

export function applyAuthResponseHeaders(
  sourceHeaders: Headers,
  response: NextResponse,
) {
  const setCookie = sourceHeaders.getSetCookie?.() ?? [];

  if (setCookie.length > 0) {
    for (const cookie of setCookie) {
      response.headers.append("set-cookie", cookie);
    }
    return;
  }

  const fallbackCookie = sourceHeaders.get("set-cookie");
  if (fallbackCookie) {
    response.headers.append("set-cookie", fallbackCookie);
  }
}
