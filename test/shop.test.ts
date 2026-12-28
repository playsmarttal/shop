import assert from "node:assert/strict";
import { test } from "node:test";
import { deliveryToWarehouse, shippingFee } from "../src/lib/shop-pricing.ts";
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
