import { createRemoteJWKSet, jwtVerify } from "jose";

import { firebaseConfig } from "@/lib/firebase";

const MAX_PHONE_AUTH_AGE_SECONDS = 10 * 60;

const firebaseJwks = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com",
  ),
);

export async function verifyFirebaseIdToken(idToken: string) {
  const projectId = firebaseConfig.projectId;

  if (!projectId) {
    throw new Error("Firebase project id is not configured");
  }

  const { payload } = await jwtVerify(idToken, firebaseJwks, {
    audience: projectId,
    issuer: `https://securetoken.google.com/${projectId}`,
  });

  const authTime = payload.auth_time;
  const phoneNumber = payload.phone_number;
  const firebaseUid = payload.user_id ?? payload.sub;
  const firebaseClaims =
    typeof payload.firebase === "object" && payload.firebase !== null
      ? (payload.firebase as { sign_in_provider?: unknown })
      : null;
  const signInProvider = firebaseClaims?.sign_in_provider;

  if (
    typeof phoneNumber !== "string" ||
    typeof firebaseUid !== "string" ||
    typeof authTime !== "number"
  ) {
    throw new Error("Firebase token is missing phone details");
  }

  if (signInProvider !== "phone") {
    throw new Error("Firebase token was not issued by phone authentication");
  }

  const nowInSeconds = Math.floor(Date.now() / 1000);

  if (authTime > nowInSeconds + 60) {
    throw new Error("Firebase token auth time is invalid");
  }

  if (nowInSeconds - authTime > MAX_PHONE_AUTH_AGE_SECONDS) {
    throw new Error("Phone verification session expired. Please request a new OTP.");
  }

  return {
    authTime,
    firebaseUid,
    phoneNumber,
  };
}
