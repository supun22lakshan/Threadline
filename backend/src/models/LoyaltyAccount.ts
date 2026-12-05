import mongoose, { Document, Schema } from 'mongoose';

export type LoyaltyTier = 'Bronze' | 'Silver' | 'Gold';

export interface LoyaltyAccountDocument extends Document {
  userId: mongoose.Types.ObjectId;
  memberId: string;
  pointsBalance: number;
  lifetimePoints: number;
  completedOrders: number;
  tier: LoyaltyTier;
}

const loyaltyAccountSchema = new Schema<LoyaltyAccountDocument>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
  memberId: { type: String, required: true, unique: true, trim: true },
  pointsBalance: { type: Number, required: true, min: 0, default: 0 },
  lifetimePoints: { type: Number, required: true, min: 0, default: 0 },
  completedOrders: { type: Number, required: true, min: 0, default: 0 },
  tier: { type: String, enum: ['Bronze', 'Silver', 'Gold'], default: 'Bronze', required: true },
}, { timestamps: true });

export const LoyaltyAccount = mongoose.model<LoyaltyAccountDocument>('LoyaltyAccount', loyaltyAccountSchema);
