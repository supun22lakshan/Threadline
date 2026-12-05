import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { generateOrderId } from './orderId';

describe('generateOrderId', () => {
  it('creates an uppercase order reference with 96 bits of randomness', () => {
    const orderId = generateOrderId();
    assert.match(orderId, /^ORD-[A-F0-9]{24}$/);
  });

  it('creates distinct references for repeated calls', () => {
    const orderIds = new Set(Array.from({ length: 1000 }, () => generateOrderId()));
    assert.equal(orderIds.size, 1000);
  });
});
