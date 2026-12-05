import mongoose, { Document, Schema } from 'mongoose';

export type LoyaltyTransactionType = 'earn' | 'redeem' | 'refund-reversal' | 'adjustment';

export interface LoyaltyTransactionDocument extends Document {
  userId: mongoose.Types.ObjectId;
  orderId?: string;
  type: LoyaltyTransactionType;
  points: number;
  description: string;
  idempotencyKey: string;
  createdAt: Date;
}

const loyaltyTransactionSchema = new Schema<LoyaltyTransactionDocument>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  orderId: { type: String, trim: true, maxlength: 100 },
  type: { type: String, enum: ['earn', 'redeem', 'refund-reversal', 'adjustment'], required: true },
  points: { type: Number, required: true, min: 1 },
  description: { type: String, required: true, maxlength: 240 },
  idempotencyKey: { type: String, required: true, unique: true, maxlength: 180 },
}, { timestamps: { createdAt: true, updatedAt: false } });

loyaltyTransactionSchema.index({ userId: 1, createdAt: -1 });
loyaltyTransactionSchema.index({ userId: 1, orderId: 1, type: 1 });

export const LoyaltyTransaction = mongoose.model<LoyaltyTransactionDocument>(
  'LoyaltyTransaction',
  loyaltyTransactionSchema,
);
