import mongoose, { Schema, Document } from 'mongoose';
import type { IProduct, ProductCategory } from '../types/product';
import { PRODUCT_CATEGORIES } from '../types/product';

export interface ProductDocument extends Omit<IProduct, '_id'>, Document {}

const colorSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 40 },
    hex: { type: String, required: true, match: /^#[0-9a-fA-F]{6}$/ },
    code: { type: String, required: true, trim: true, maxlength: 40 },
  },
  { _id: false }
);

const variantSchema = new Schema(
  {
    sku: { type: String, required: true, trim: true, maxlength: 80 },
    color: { type: colorSchema, required: true },
    size: { type: String, required: true, trim: true, maxlength: 12 },
    stock: { type: Number, required: true, min: 0, max: 100000, default: 0 },
    images: { type: [String], default: [] },
  },
  { _id: false }
);

const imageSchema = new Schema(
  {
    url: { type: String, required: true },
    alt: { type: String, required: true, maxlength: 180 },
    view: {
      type: String,
      enum: ['front', 'back', 'side', 'detail', 'lifestyle'],
      required: true,
    },
  },
  { _id: false }
);

const productSchema = new Schema<ProductDocument>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    category: {
      type: String,
      required: true,
      enum: [...PRODUCT_CATEGORIES] satisfies ProductCategory[],
    },
    sizes: { type: [String], required: true, default: [] },
    imageUrl: { type: String, required: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    isFeatured: { type: Boolean, default: false },
    colors: { type: [colorSchema], default: [] },
    variants: { type: [variantSchema], default: [] },
    images: { type: [imageSchema], default: [] },
    material: { type: String, trim: true, maxlength: 100 },
    fit: { type: String, enum: ['slim', 'regular', 'relaxed', 'oversized'] },
    isNewArrival: { type: Boolean, default: false },
    isCustomizable: { type: Boolean, default: false },
    tags: { type: [String], default: [] },
  },
  { timestamps: true }
);

productSchema.index({ category: 1, isFeatured: 1 });
productSchema.index({ isNewArrival: 1, createdAt: -1 });
productSchema.index({ 'variants.sku': 1 }, { sparse: true });

export const Product = mongoose.model<ProductDocument>('Product', productSchema);
