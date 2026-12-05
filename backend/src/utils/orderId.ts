import crypto from 'crypto';

export function generateOrderId(): string {
  return `ORD-${crypto.randomBytes(12).toString('hex').toUpperCase()}`;
}
