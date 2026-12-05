import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculatePrice } from './pricing';

describe('calculatePrice', () => {
  it('includes customization fees before applying a tier discount', () => {
    const result = calculatePrice([
      { basePrice: 2500, customizationFee: 350, quantity: 2 },
    ], 0.05);
    assert.equal(result.subtotal, 5700);
    assert.equal(result.discountAmount, 285);
    assert.equal(result.total, 5415);
  });

  it('rounds monetary values to cents and never returns a negative total', () => {
    const result = calculatePrice([
      { basePrice: 10.005, quantity: 1 },
    ], 0.8);
    assert.equal(result.subtotal, 10.01);
    assert.equal(result.total, 2);
    assert.ok(result.total >= 0);
  });

  it('rejects empty carts and invalid quantities', () => {
    assert.throws(() => calculatePrice([]), /At least one cart item/);
    assert.throws(() => calculatePrice([{ basePrice: 100, quantity: 0 }]), /Invalid price or quantity/);
  });

  it('rejects an out-of-policy discount rate', () => {
    assert.throws(() => calculatePrice([{ basePrice: 100, quantity: 1 }], 0.95), /Discount rate/);
  });
});
