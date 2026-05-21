import { createHash } from "crypto";
import { splitSetCookieHeader } from "better-auth/cookies";
import { NextResponse } from "next/server";

// import { dbConnect } from "@/db";
// import { UserAddressModel } from "@/db/schemas";
// import { getFormattedAddress } from "@/lib/address";

const DEMO_AUTH_EMAIL_DOMAIN = "phone.kishanseva.local";

type BasicProfileUser = {
  id?: string | null;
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

export async function isUserProfileComplete(user?: BasicProfileUser | null) {
  if (!user) {
    return false;
  }
  
  const name = user.name?.trim();
  const phone = user.phone?.trim();
  // let address = user.address?.trim() ?? "";

  if (user.id) {
    // await dbConnect();
    // const userAddress = await UserAddressModel.findOne({
    //   userId: user.id,
    // })
    //   .select({ addressDetails: 1 })
    //   .lean();

    // address = getFormattedAddress(userAddress?.addressDetails, address);
  }

  // if (!name || !address) {
  if (!name || !phone) {
    return false;
  }

  return true;
}

export async function getPostAuthRedirectPath(user?: BasicProfileUser | null) {
  return (await isUserProfileComplete(user))
    ? "/home"
    : "/profile?onboarding=true";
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
    for (const cookie of splitSetCookieHeader(fallbackCookie)) {
      response.headers.append("set-cookie", cookie);
    }
  }
}
