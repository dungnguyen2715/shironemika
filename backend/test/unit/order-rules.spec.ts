import assert from 'node:assert/strict';
import test from 'node:test';
import { canTransitionFulfillment, effectiveUnitPrice } from '../../src/modules/orders/order-rules';

test('checkout uses a valid discount price and rejects malformed price inputs', () => {
  assert.equal(effectiveUnitPrice(120_000), 120_000);
  assert.equal(effectiveUnitPrice(120_000, 90_000), 90_000);
  assert.throws(() => effectiveUnitPrice(120_000, 120_000), /INVALID_PRODUCT_DISCOUNT/);
  assert.throws(() => effectiveUnitPrice(120_000, 0), /INVALID_PRODUCT_DISCOUNT/);
  assert.throws(() => effectiveUnitPrice(1.5), /INVALID_PRODUCT_PRICE/);
});

test('fulfillment requires a recorded payment before confirmation', () => {
  assert.equal(canTransitionFulfillment('pending', 'confirmed', 'unpaid'), false);
  assert.equal(canTransitionFulfillment('pending', 'confirmed', 'pending_verification'), false);
  assert.equal(canTransitionFulfillment('pending', 'confirmed', 'paid'), true);
});

test('fulfillment follows the defined shipping sequence and allows unpaid cancellation only', () => {
  assert.equal(canTransitionFulfillment('pending', 'cancelled', 'unpaid'), true);
  assert.equal(canTransitionFulfillment('pending', 'cancelled', 'pending_verification'), false);
  assert.equal(canTransitionFulfillment('confirmed', 'packing', 'paid'), true);
  assert.equal(canTransitionFulfillment('packing', 'shipped', 'paid'), true);
  assert.equal(canTransitionFulfillment('shipped', 'completed', 'paid'), true);
  assert.equal(canTransitionFulfillment('confirmed', 'shipped', 'paid'), false);
  assert.equal(canTransitionFulfillment('completed', 'cancelled', 'paid'), false);
});
