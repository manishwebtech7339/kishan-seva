import { headers } from "next/headers";

import type { AuthSession } from "@/lib/auth";
import { getAuth } from "@/lib/auth";

export async function checkSession(): Promise<AuthSession | null> {
  try {
    const requestHeaders = await headers();
    const auth = await getAuth();

    return auth.api.getSession({
      headers: requestHeaders,
    });
  } catch  {
    return null
  }
}
