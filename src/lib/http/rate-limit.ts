export interface RateLimitDecision {
  allowed: boolean;
  firstRejection: boolean;
  limit: number;
  remaining: number;
  resetSeconds: number;
}

export interface RateLimiterOptions {
  limit: number;
  windowMs: number;
  maxKeys?: number;
  now?: () => number;
}

const DEFAULT_MAX_KEYS = 10_000;

export function createRateLimiter({ limit, windowMs, maxKeys = DEFAULT_MAX_KEYS, now = Date.now }: RateLimiterOptions) {
  const windows = new Map<string, { count: number; reset: number }>();

  const evict = (t: number) => {
    for (const [key, entry] of windows) if (entry.reset <= t) windows.delete(key);
    while (windows.size >= maxKeys) {
      const oldest = windows.keys().next();
      if (oldest.done) break;
      windows.delete(oldest.value);
    }
  };

  return (key: string): RateLimitDecision => {
    const t = now();
    let entry = windows.get(key);
    if (!entry || entry.reset <= t) {
      if (entry) windows.delete(key);
      if (windows.size >= maxKeys) evict(t);
      entry = { count: 0, reset: t + windowMs };
      windows.set(key, entry);
    }
    entry.count++;
    return {
      allowed: entry.count <= limit,
      firstRejection: entry.count === limit + 1,
      limit,
      remaining: Math.max(0, limit - entry.count),
      resetSeconds: Math.max(1, Math.ceil((entry.reset - t) / 1000)),
    };
  };
}

export function clientKey(headers: Headers): string {
  return headers.get("x-real-ip")?.trim() || headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anonymous";
}

export function rateLimitHeaders(d: RateLimitDecision): Record<string, string> {
  const base = {
    "RateLimit-Limit": String(d.limit),
    "RateLimit-Remaining": String(d.remaining),
    "RateLimit-Reset": String(d.resetSeconds),
  };
  return d.allowed ? base : { ...base, "Retry-After": String(d.resetSeconds) };
}
