import { headers } from "next/headers";

import type { AuthSession } from "@/lib/auth";
import { getAuth } from "@/lib/auth";

export async function checkSession(): Promise<AuthSession | null> {
  try {
    console.time("headers");
    const requestHeaders = await headers();
    console.timeEnd("headers");

    console.time("getAuth");
    const auth = await getAuth();
    console.timeEnd("getAuth");

    console.time("getSession");
    const session = await auth.api.getSession({
      headers: requestHeaders,
    });
    console.timeEnd("getSession");

    return session;
  } catch {
    return null;
  }
}