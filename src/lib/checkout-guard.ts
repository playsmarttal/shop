import { createHash } from "node:crypto";
import { clientAddress, createRateLimiter, type RateVerdict } from "./rate-limit";

const TEN_MINUTES = 10 * 60_000;

/** Every order reserves stock in the warehouse, so the whole shop has a ceiling too. */
export function createCheckoutGuard(limits = { visitor: 10, shop: 100 }) {
  const visitor = createRateLimiter({ limit: limits.visitor, windowMs: TEN_MINUTES });
  const shop = createRateLimiter({ limit: limits.shop, windowMs: TEN_MINUTES });
  return (headers: { get(name: string): string | null }, now = Date.now()): RateVerdict => {
    const own = visitor(clientAddress(headers), now);
    return own.ok ? shop("all", now) : own;
  };
}

/** One checkout attempt always gets the same order number, so sending it again cannot order twice. */
export function orderNumber(checkoutId: string): string {
  return `WEB-${createHash("sha256").update(checkoutId).digest("hex").slice(0, 12).toUpperCase()}`;
}
