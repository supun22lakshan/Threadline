import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { LoyaltyAccount, LoyaltyTier } from '../models/LoyaltyAccount';
import { LoyaltyTransaction } from '../models/LoyaltyTransaction';

function tierForCompletedOrders(orders: number): LoyaltyTier {
  if (orders >= 15) return 'Gold';
  if (orders >= 5) return 'Silver';
  return 'Bronze';
}

/**
 * Call only after the order lifecycle has authoritatively marked an order Completed.
 * The unique idempotency key makes retries safe and prevents duplicate point awards.
 */
export async function awardCompletedOrderPoints(
  userId: string,
  orderId: string,
  eligibleAmountLkr: number,
): Promise<number> {
  if (!mongoose.isValidObjectId(userId) || !orderId.trim() ||
      !Number.isFinite(eligibleAmountLkr) || eligibleAmountLkr < 0) {
    throw new Error('Invalid loyalty award input');
  }
  const points = Math.floor(eligibleAmountLkr / 100);
  if (points < 1) return 0;

  const session = await mongoose.startSession();
  let awarded = 0;
  try {
    await session.withTransaction(async () => {
      const key = `earn:${orderId}`;
      const exists = await LoyaltyTransaction.findOne({ idempotencyKey: key }).session(session);
      if (exists) return;

      let account = await LoyaltyAccount.findOne({ userId }).session(session);
      if (!account) {
        account = new LoyaltyAccount({
          userId,
          memberId: `TL-${randomBytes(4).toString('hex').toUpperCase()}`,
          pointsBalance: 0,
          lifetimePoints: 0,
          completedOrders: 0,
          tier: 'Bronze',
        });
      }
      account.pointsBalance += points;
      account.lifetimePoints += points;
      account.completedOrders += 1;
      account.tier = tierForCompletedOrders(account.completedOrders);
      await account.save({ session });
      await LoyaltyTransaction.create([{
        userId,
        orderId,
        type: 'earn',
        points,
        description: `Points earned from completed order ${orderId}`,
        idempotencyKey: key,
      }], { session });
      awarded = points;
    });
    return awarded;
  } catch (error) {
    if ((error as { code?: number })?.code === 11000) return 0;
    throw error;
  } finally {
    await session.endSession();
  }
}

/** Reverse a completed order's points once when a full refund is confirmed. */
export async function reverseRefundedOrderPoints(userId: string, orderId: string): Promise<number> {
  if (!mongoose.isValidObjectId(userId) || !orderId.trim()) {
    throw new Error('Invalid loyalty reversal input');
  }
  const session = await mongoose.startSession();
  let reversed = 0;
  try {
    await session.withTransaction(async () => {
      const key = `refund:${orderId}`;
      const alreadyReversed = await LoyaltyTransaction.findOne({ idempotencyKey: key }).session(session);
      if (alreadyReversed) return;
      const earned = await LoyaltyTransaction.findOne({ userId, orderId, type: 'earn' }).session(session);
      if (!earned) return;
      const account = await LoyaltyAccount.findOne({ userId }).session(session);
      if (!account) return;

      const points = Math.min(account.pointsBalance, earned.points);
      account.pointsBalance -= points;
      account.completedOrders = Math.max(0, account.completedOrders - 1);
      account.tier = tierForCompletedOrders(account.completedOrders);
      await account.save({ session });
      await LoyaltyTransaction.create([{
        userId,
        orderId,
        type: 'refund-reversal',
        points: Math.max(1, points),
        description: `Points reversed for refunded order ${orderId}`,
        idempotencyKey: key,
      }], { session });
      reversed = points;
    });
    return reversed;
  } catch (error) {
    if ((error as { code?: number })?.code === 11000) return 0;
    throw error;
  } finally {
    await session.endSession();
  }
}
