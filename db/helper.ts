import { headers } from "next/headers";

import type { AuthSession } from "@/lib/auth";
import { getAuth } from "@/lib/auth";

export async function checkSession(): Promise<AuthSession | null> {
  const auth = await getAuth();

  return auth.api.getSession({
    headers: await headers(),
  });
}

export async function checkSessionForFarmer(): Promise<AuthSession | null> {
  const session = await checkSession();

  if (!session?.user || session.user.role !== "farmer") {
    return null;
  }

  return session;
}

export async function checkSessionForSeller(): Promise<AuthSession | null> {
  const session = await checkSession();

  if (!session?.user || session.user.role !== "seller") {
    return null;
  }

  return session;
}
