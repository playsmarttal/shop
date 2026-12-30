import { NextResponse } from "next/server";
import { checkoutShopOrder } from "@/lib/checkout";
import { createCheckoutGuard } from "@/lib/checkout-guard";
import { parseBody, shopCheckoutSchema } from "@/lib/validators";

const guard = createCheckoutGuard();

export async function POST(req: Request) {
  const verdict = guard(req.headers);
  if (!verdict.ok) {
    return NextResponse.json(
      { error: "יותר מדי הזמנות בזמן קצר. נסו שוב בעוד כמה דקות." },
      { status: 429, headers: { "Retry-After": String(verdict.retryAfter) } },
    );
  }
  try {
    const body = parseBody(shopCheckoutSchema, await req.json());
    return NextResponse.json(await checkoutShopOrder(body));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
