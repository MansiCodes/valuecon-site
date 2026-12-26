const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;

/** In-memory brute-force guard for password sign-in, keyed by email + IP. */
export function createLoginThrottle({ maxFailures = MAX_FAILURES, windowMs = WINDOW_MS, now = Date.now } = {}) {
  const failures = new Map();

  const entry = (key) => {
    const e = failures.get(key);
    if (e && now() - e.first > windowMs) {
      failures.delete(key);
      return null;
    }
    return e;
  };

  return {
    /** Milliseconds until the key may try again, or 0 if allowed. */
    retryAfter(key) {
      const e = entry(key);
      return e && e.count >= maxFailures ? Math.max(0, e.first + windowMs - now()) : 0;
    },
    fail(key) {
      const e = entry(key);
      if (e) e.count += 1;
      else failures.set(key, { count: 1, first: now() });
    },
    reset(key) {
      failures.delete(key);
    },
  };
}

export const loginThrottle = createLoginThrottle();
