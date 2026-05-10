import type { NextRequest } from "next/server";

type RateLimitOptions = {
  max: number;
  windowMs: number;
};

type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
};

const globalRateLimitStore = globalThis as typeof globalThis & {
  __kishanSevaRateLimitStore?: Map<string, number[]>;
};

function getRateLimitStore() {
  if (!globalRateLimitStore.__kishanSevaRateLimitStore) {
    globalRateLimitStore.__kishanSevaRateLimitStore = new Map();
  }

  return globalRateLimitStore.__kishanSevaRateLimitStore;
}

export function getRequestClientIp(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    const [firstIp] = forwardedFor.split(",");
    const clientIp = firstIp?.trim();

    if (clientIp) {
      return clientIp;
    }
  }

  return (
    request.headers.get("x-real-ip") ??
    request.headers.get("cf-connecting-ip") ??
    "unknown"
  );
}

export function checkRequestRateLimit(
  key: string,
  options: RateLimitOptions,
): RateLimitResult {
  const now = Date.now();
  const store = getRateLimitStore();
  const windowStart = now - options.windowMs;
  const recentHits = (store.get(key) ?? []).filter(
    (timestamp) => timestamp > windowStart,
  );

  if (recentHits.length >= options.max) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((recentHits[0] + options.windowMs - now) / 1000),
    );

    store.set(key, recentHits);

    return {
      allowed: false,
      retryAfterSeconds,
    };
  }

  recentHits.push(now);
  store.set(key, recentHits);

  return {
    allowed: true,
    retryAfterSeconds: 0,
  };
}
