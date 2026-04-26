import { createHash } from "crypto";
import { NextResponse } from "next/server";

const DEMO_AUTH_EMAIL_DOMAIN = "phone.kishanseva.local";

type BasicProfileUser = {
  name?: string | null;
  phone?: string | null;
  address?: string | null;
};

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

export function getAuthIdentityFromPhone(phoneNumber: string) {
  const normalizedPhone = normalizePhoneNumber(phoneNumber);
  const localPhone = normalizedPhone.replace(/\D/g, "");
  const email = `user.${localPhone}@${DEMO_AUTH_EMAIL_DOMAIN}`;
  const secret = process.env.BETTER_AUTH_SECRET ?? "kishan-seva-auth";
  const password = createHash("sha256")
    .update(`${secret}:${localPhone}`)
    .digest("hex");

  return {
    email,
    password,
    normalizedPhone,
  };
}

export function isUserProfileComplete(user?: BasicProfileUser | null) {
  if (!user) {
    return false;
  }
  
  const name = user.name?.trim();
  const phone = user.phone?.trim();
  const address = user.address?.trim();

  if (!name || !address) {
    return false;
  }

  return !phone || name !== phone;
}

export function getPostAuthRedirectPath(user?: BasicProfileUser | null) {
  return isUserProfileComplete(user) ? "/home" : "/profile?onboarding=true";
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
