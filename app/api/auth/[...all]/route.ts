import { toNextJsHandler } from "better-auth/next-js";
import type { NextRequest } from "next/server";

import { getAuth } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const auth = await getAuth();
  const handler = toNextJsHandler(
    auth as unknown as Parameters<typeof toNextJsHandler>[0],
  );
  return handler.GET(request);
}

export async function POST(request: NextRequest) {
  const auth = await getAuth();
  const handler = toNextJsHandler(
    auth as unknown as Parameters<typeof toNextJsHandler>[0],
  );
  return handler.POST(request);
}
