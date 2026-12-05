import mongoose, { Schema, Document } from 'mongoose';
import type { IOrder, PaymentStatus, InventoryStatus } from '../types/order';

export interface OrderDocument extends Omit<IOrder, '_id'>, Document {}

const customizationSchema = new Schema({
  color: {
    name: { type: String, required: true, maxlength: 40 },
    hex: { type: String, required: true, match: /^#[0-9a-fA-F]{6}$/ },
    code: { type: String, required: true, maxlength: 40 },
  },
  size: { type: String, required: true, maxlength: 12 },
  designUrl: { type: String, maxlength: 2048 },
  designAssetId: { type: Schema.Types.ObjectId, ref: 'CustomArtwork' },
  placement: { type: String, enum: ['front', 'back'], required: true },
  notes: { type: String, maxlength: 500 },
  customFee: { type: Number, min: 0, required: true, default: 0 },
}, { _id: false });

const orderItemSchema = new Schema({
  productId: { type: String, required: true },
  title: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 1 },
  size: { type: String, required: true },
  customization: { type: customizationSchema },
  variantSku: { type: String, maxlength: 80 },
  lineSubtotal: { type: Number, min: 0 },
}, { _id: false });

const priceBreakdownSchema = new Schema({
  subtotal: { type: Number, required: true, min: 0 },
  loyaltyDiscountRate: { type: Number, required: true, min: 0, max: 0.8 },
  loyaltyDiscountAmount: { type: Number, required: true, min: 0 },
  couponDiscountAmount: { type: Number, required: true, min: 0 },
  total: { type: Number, required: true, min: 0 },
}, { _id: false });

const billingDetailsSchema = new Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  city: { type: String, required: true },
  country: { type: String, required: true },
}, { _id: false });

const deliveryDetailsSchema = new Schema({
  shippingAddress: { type: String, required: true },
  shippingCity: { type: String, required: true },
}, { _id: false });

const orderSchema = new Schema<OrderDocument>({
  orderId: { type: String, required: true, unique: true },
  items: { type: [orderItemSchema], required: true },
  totalAmount: { type: Number, required: true, min: 0 },
  priceBreakdown: { type: priceBreakdownSchema },
  loyaltyTier: { type: String, enum: ['Bronze', 'Silver', 'Gold'] },
  pointsEarned: { type: Number, min: 0, default: 0 },
  fulfillmentStatus: {
    type: String,
    enum: ['Pending', 'Design Review', 'Approved', 'Production', 'Quality Check', 'Dispatched', 'Delivered', 'Cancelled'],
    default: 'Pending',
  },
  inventoryStatus: {
    type: String, required: true,
    enum: ['Pending', 'Deducted', 'Insufficient'] satisfies InventoryStatus[],
    default: 'Pending',
  },
  paymentStatus: {
    type: String, required: true,
    enum: ['Pending', 'Paid', 'Failed'] satisfies PaymentStatus[],
    default: 'Pending',
  },
  billingDetails: { type: billingDetailsSchema, required: true },
  deliveryDetails: { type: deliveryDetailsSchema, required: true },
}, { timestamps: true });

export const Order = mongoose.model<OrderDocument>('Order', orderSchema);
