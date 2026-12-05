import mongoose from 'mongoose';
import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Product } from '../models/Product';
import { CustomArtwork } from '../models/CustomArtwork';
import { LoyaltyAccount } from '../models/LoyaltyAccount';
import { calculatePrice } from '../utils/pricing';

const CUSTOM_ARTWORK_FEE_LKR = 750;
const TIER_DISCOUNTS = { Bronze: 0.02, Silver: 0.05, Gold: 0.08 } as const;

interface QuoteItemInput {
  productId: string;
  quantity: number;
  size: string;
  colorCode?: string;
  color?: { name: string; hex: string; code: string };
  notes?: string;
  variantSku?: string;
  designAssetId?: string;
  placement?: 'front' | 'back';
}

export async function quoteCart(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user?.userId || !mongoose.isValidObjectId(req.user.userId)) {
      res.status(401).json({ message: 'Sign in to calculate your member checkout quote' });
      return;
    }
    const items = req.body?.items as QuoteItemInput[] | undefined;
    if (!Array.isArray(items) || items.length < 1 || items.length > 50) {
      res.status(400).json({ message: 'Cart must contain between 1 and 50 items' });
      return;
    }
    const validItems = items.every((item) => item && mongoose.isValidObjectId(item.productId) &&
      Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 100 &&
      typeof item.size === 'string' && item.size.trim().length > 0 && item.size.length <= 12 &&
      (item.designAssetId === undefined || mongoose.isValidObjectId(item.designAssetId)) &&
      (item.color === undefined || (item.color !== null && typeof item.color.name === 'string' && item.color.name.length <= 40 &&
        typeof item.color.code === 'string' && item.color.code.length <= 40 &&
        typeof item.color.hex === 'string' && /^#[0-9a-fA-F]{6}$/.test(item.color.hex))) &&
      (item.notes === undefined || (typeof item.notes === 'string' && item.notes.length <= 500)) &&
      (item.colorCode === undefined || (typeof item.colorCode === 'string' && item.colorCode.length <= 40)) &&
      (item.variantSku === undefined || (typeof item.variantSku === 'string' && item.variantSku.length <= 80)) &&
      (item.placement === undefined || item.placement === 'front' || item.placement === 'back'));
    if (!validItems) {
      res.status(400).json({ message: 'One or more cart items are invalid' });
      return;
    }

    const ids = [...new Set(items.map((item) => item.productId))];
    const products = await Product.find({ _id: { $in: ids } }).lean();
    const productMap = new Map(products.map((product) => [String(product._id), product]));
    const requestedStock = new Map<string, number>();
    const pricedLines = [];
    const responseItems = [];

    for (const item of items) {
      const product = productMap.get(item.productId);
      if (!product) {
        res.status(404).json({ message: 'A product in your cart is no longer available' });
        return;
      }
      if (!product.sizes.includes(item.size)) {
        res.status(409).json({ message: `${product.title} is not available in size ${item.size}` });
        return;
      }

      let variantSku: string | undefined;
      let selectedColor = item.color;
      let availableStock = product.stock;
      if (product.variants?.length) {
        const variant = product.variants.find((candidate) =>
          (item.variantSku ? candidate.sku === item.variantSku : candidate.size === item.size) &&
          candidate.size === item.size &&
          (item.colorCode ? candidate.color.code === item.colorCode : true));
        if (!variant) {
          res.status(409).json({ message: `Selected color and size are unavailable for ${product.title}` });
          return;
        }
        variantSku = variant.sku;
        selectedColor = variant.color;
        availableStock = variant.stock;
      }

      if (item.colorCode && product.colors?.length && !product.colors.some((color) => color.code === item.colorCode)) {
        res.status(409).json({ message: `Selected color is unavailable for ${product.title}` });
        return;
      }
      const stockKey = `${product._id}:${variantSku ?? 'legacy-stock'}`;
      const totalRequested = (requestedStock.get(stockKey) ?? 0) + item.quantity;
      requestedStock.set(stockKey, totalRequested);
      if (totalRequested > availableStock) {
        res.status(409).json({ message: `Not enough stock for ${product.title} in the selected variant` });
        return;
      }

      let customizationFee = 0;
      if (item.designAssetId) {
        if (product.category === 'Accessories' || product.isCustomizable === false) {
          res.status(400).json({ message: `${product.title} is not enabled for custom artwork` });
          return;
        }
        if (!item.colorCode || !item.placement || !selectedColor || selectedColor.code !== item.colorCode) {
          res.status(400).json({ message: 'Custom artwork requires a color and placement' });
          return;
        }
        const artwork = await CustomArtwork.findOne({ _id: item.designAssetId, ownerId: req.user.userId }).select('_id');
        if (!artwork) {
          res.status(403).json({ message: 'The uploaded artwork does not belong to this account' });
          return;
        }
        customizationFee = CUSTOM_ARTWORK_FEE_LKR;
      }

      pricedLines.push({ basePrice: product.price, customizationFee, quantity: item.quantity });
      responseItems.push({
        productId: String(product._id),
        title: product.title,
        basePrice: product.price,
        customizationFee,
        quantity: item.quantity,
        size: item.size,
        colorCode: item.colorCode ?? null,
        color: selectedColor ?? null,
        designAssetId: item.designAssetId ?? null,
        placement: item.placement ?? null,
        notes: item.notes?.trim().slice(0, 500) ?? null,
        variantSku: variantSku ?? null,
      });
    }

    const account = await LoyaltyAccount.findOne({ userId: req.user.userId }).select('tier');
    const tier = account?.tier ?? 'Bronze';
    const pricing = calculatePrice(pricedLines, TIER_DISCOUNTS[tier]);
    res.json({ currency: 'LKR', tier, items: responseItems, pricing });
  } catch (error) {
    console.error('Checkout quote error:', error);
    res.status(500).json({ message: 'Unable to calculate checkout quote' });
  }
}
