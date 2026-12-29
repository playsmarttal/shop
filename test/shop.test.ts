import assert from "node:assert/strict";
import { test } from "node:test";
import { deliveryToWarehouse, shippingFee } from "../src/lib/shop-pricing.ts";
import { createCheckoutGuard, orderNumber } from "../src/lib/checkout-guard.ts";
import { checkoutIdFor, finishCheckout } from "../src/lib/checkout-id.ts";
import { parseBody, shopCheckoutSchema } from "../src/lib/validators.ts";

test("shop shipping follows the published PlaySmart fee bands", () => {
  assert.equal(shippingFee("self_pickup", 20), 0);
  assert.equal(shippingFee("pickup_point", 50), 15);
  assert.equal(shippingFee("pickup_point", 199), 0);
  assert.equal(shippingFee("courier", 100), 25);
  assert.equal(shippingFee("courier", 349), 0);
  assert.equal(shippingFee("express", 100), 39);
  assert.deepEqual(deliveryToWarehouse("express"), {
    deliveryMethod: "courier",
    type: "same_day",
  });
});

test("shop checkout requires a demo payment confirmation", () => {
  assert.throws(() =>
    parseBody(shopCheckoutSchema, {
      checkoutId: "22222222-2222-4222-8222-222222222222",
      recipientName: "לקוח",
      recipientPhone: "0501234567",
      shipStreet: "אלנבי",
      shipCity: "תל אביב",
      delivery: "courier",
      demoPayment: false,
      lines: [{ productId: "11111111-1111-4111-8111-111111111111", quantity: 1 }],
    }),
  );
});

test("one visitor cannot flood the shop, and the whole shop has a ceiling", () => {
  const guard = createCheckoutGuard({ visitor: 2, shop: 3 });
  const from = (address: string) => guard(new Headers({ "cf-connecting-ip": address }), 0).ok;
  assert.deepEqual([from("1.1.1.1"), from("1.1.1.1"), from("1.1.1.1")], [true, true, false]);
  assert.deepEqual([from("2.2.2.2"), from("3.3.3.3")], [true, false]);
});

test("a retry keeps its order number, and a changed or finished order gets a new one", () => {
  const store = new Map<string, string>();
  Object.assign(globalThis, {
    sessionStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
      removeItem: (key: string) => store.delete(key),
    },
  });
  const first = checkoutIdFor({ lines: [1] });
  assert.equal(checkoutIdFor({ lines: [1] }), first);
  assert.equal(orderNumber(first), orderNumber(first));
  assert.match(orderNumber(first), /^WEB-[0-9A-F]{12}$/);
  const changed = checkoutIdFor({ lines: [2] });
  assert.notEqual(changed, first);
  finishCheckout();
  assert.notEqual(checkoutIdFor({ lines: [2] }), changed);
});
