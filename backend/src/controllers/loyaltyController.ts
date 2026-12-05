import { randomBytes } from 'node:crypto';
import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { LoyaltyAccount } from '../models/LoyaltyAccount';
import { LoyaltyTransaction } from '../models/LoyaltyTransaction';

const TIER_RULES = {
  Bronze: { discountRate: 0.02, nextTier: 'Silver' },
  Silver: { discountRate: 0.05, nextTier: 'Gold' },
  Gold: { discountRate: 0.08, nextTier: null },
} as const;

export async function getMyLoyaltyAccount(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user?.userId) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }

    const memberId = `TL-${randomBytes(4).toString('hex').toUpperCase()}`;
    const account = await LoyaltyAccount.findOneAndUpdate(
      { userId: req.user.userId },
      { $setOnInsert: { userId: req.user.userId, memberId, pointsBalance: 0, lifetimePoints: 0, completedOrders: 0, tier: 'Bronze' } },
      { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true },
    );
    if (!account) {
      res.status(500).json({ message: 'Unable to initialize loyalty account' });
      return;
    }

    const transactions = await LoyaltyTransaction.find({ userId: req.user.userId })
      .sort({ createdAt: -1 }).limit(10).select('type points description createdAt').lean();

    const rule = TIER_RULES[account.tier];
    const nextThreshold = account.tier === 'Bronze' ? 5 : account.tier === 'Silver' ? 15 : null;
    const progress = nextThreshold === null ? 100 : Math.min(100, Math.round((account.completedOrders / nextThreshold) * 100));

    res.json({
      memberId: account.memberId,
      tier: account.tier,
      pointsBalance: account.pointsBalance,
      lifetimePoints: account.lifetimePoints,
      completedOrders: account.completedOrders,
      discountRate: rule.discountRate,
      nextTier: rule.nextTier,
      ordersToNextTier: nextThreshold === null ? 0 : Math.max(0, nextThreshold - account.completedOrders),
      progress,
      activePerks: [`${Math.round(rule.discountRate * 100)}% member discount`, 'Member-only collection access'],
      recentTransactions: transactions,
    });
  } catch (error) {
    console.error('Loyalty account error:', error);
    res.status(500).json({ message: 'Unable to load loyalty account' });
  }
}
