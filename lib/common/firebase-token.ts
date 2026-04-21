import { createRemoteJWKSet, jwtVerify } from "jose";

import { firebaseConfig } from "@/lib/firebase";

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

  const phoneNumber = payload.phone_number;
  const firebaseUid = payload.user_id ?? payload.sub;

  if (typeof phoneNumber !== "string" || typeof firebaseUid !== "string") {
    throw new Error("Firebase token is missing phone details");
  }

  return {
    firebaseUid,
    phoneNumber,
  };
}
