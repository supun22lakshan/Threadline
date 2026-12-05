import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';
import type { CartCustomization, CartItem } from '../core/models/cart';
import type { Product } from '../core/models/product';

const CART_STORAGE_KEY = 'threadline-cart';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly itemsSubject = new BehaviorSubject<CartItem[]>(this.readStoredCart());

  readonly items$ = this.itemsSubject.asObservable();
  readonly count$ = this.items$.pipe(map((items) => items.reduce((sum, item) => sum + item.quantity, 0)));
  readonly total$ = this.items$.pipe(
    map((items) => items.reduce((sum, item) => sum + (item.price + (item.customization?.customFee ?? 0)) * item.quantity, 0))
  );

  get snapshot(): CartItem[] { return this.itemsSubject.getValue(); }

  addToCart(product: Product, size: string, quantity = 1): void {
    if (!size || product.stock < 1 || !Number.isInteger(quantity) || quantity < 1) return;
    const maxStock = product.stock;
    const items = [...this.snapshot];
    const existingIndex = items.findIndex((item) => item.productId === product._id && item.size === size && !item.customization);
    const alreadyInCart = items.reduce((sum, item) => item.productId === product._id && item.size === size ? sum + item.quantity : sum, 0);
    const available = Math.max(0, maxStock - alreadyInCart);
    if (available < 1) return;

    if (existingIndex >= 0) {
      const existing = items[existingIndex];
      items[existingIndex] = { ...existing, quantity: existing.quantity + Math.min(quantity, available), maxStock, price: product.price, title: product.title, imageUrl: product.imageUrl };
    } else {
      items.push({ productId: product._id, cartKey: `${product._id}:${size}:standard`, title: product.title, price: product.price, quantity: Math.min(quantity, available), size, imageUrl: product.imageUrl, maxStock });
    }
    this.publish(items);
  }


  addVariantToCart(product: Product, size: string, color: { name: string; hex: string; code: string }, quantity = 1): void {
    const variant = product.variants?.find((item) => item.size === size && item.color.code === color.code);
    if (!variant || variant.stock < 1 || !Number.isInteger(quantity) || quantity < 1) return;
    const cartKey = `${product._id}:${variant.sku}`;
    const existing = this.snapshot.find((item) => item.cartKey === cartKey);
    const already = this.snapshot.filter((item) => item.variantSku === variant.sku).reduce((sum, item) => sum + item.quantity, 0);
    const available = Math.max(0, variant.stock - already);
    if (available < 1) return;
    const items = [...this.snapshot];
    if (existing) {
      const index = items.findIndex((item) => item.cartKey === cartKey);
      items[index] = { ...existing, quantity: existing.quantity + Math.min(quantity, available) };
    } else {
      items.push({
        productId: product._id, cartKey, title: product.title, price: product.price,
        quantity: Math.min(quantity, available), size, imageUrl: product.imageUrl,
        maxStock: variant.stock, variantSku: variant.sku, variantColor: { ...color },
      });
    }
    this.publish(items);
  }

  addCustomizedToCart(product: Product, size: string, customization: CartCustomization, quantity = 1): void {
    if (!size || !customization.color?.code || !/^#[0-9a-fA-F]{6}$/.test(customization.color.hex) ||
        !['front', 'back'].includes(customization.placement) ||
        !Number.isFinite(customization.customFee) || customization.customFee < 0 ||
        !Number.isInteger(quantity) || quantity < 1) return;

    const variant = product.variants?.find((item) => item.size === size && item.color.code === customization.color.code);
    if (product.variants?.length && !variant) return;
    const maxStock = variant?.stock ?? product.stock;
    const matchingVariantQty = this.snapshot.reduce((sum, item) =>
      variant ? (item.variantSku === variant.sku ? sum + item.quantity : sum) :
        (item.productId === product._id && item.size === size &&
          (item.customization?.color.code ?? item.variantColor?.code ?? '') === customization.color.code ? sum + item.quantity : sum), 0);
    const available = Math.max(0, maxStock - matchingVariantQty);
    if (available < 1) return;

    const cartKey = [product._id, size, customization.color.code, customization.designAssetId ?? 'no-art', customization.placement, customization.notes ?? ''].join(':');
    const existingIndex = this.snapshot.findIndex((item) => item.cartKey === cartKey);
    const items = [...this.snapshot];
    const amount = Math.min(quantity, available);
    if (existingIndex >= 0) {
      items[existingIndex] = { ...items[existingIndex], quantity: items[existingIndex].quantity + amount, maxStock };
    } else {
      items.push({
        productId: product._id, cartKey, title: product.title, price: product.price,
        quantity: amount, size, imageUrl: product.imageUrl, maxStock,
        variantSku: variant?.sku,
        customization: { ...customization },
      });
    }
    this.publish(items);
  }

  updateQuantity(productId: string, size: string, quantity: number, cartKey?: string): void {
    if (!Number.isInteger(quantity) || quantity < 1) return;
    const target = this.snapshot.find((item) => cartKey ? item.cartKey === cartKey : item.productId === productId && item.size === size);
    if (!target) return;
    const otherQuantity = this.snapshot.reduce((sum, item) => {
      if (item === target) return sum;
      const sameStock = target.variantSku
        ? item.variantSku === target.variantSku
        : item.productId === productId && item.size === size &&
          (item.customization?.color.code ?? item.variantColor?.code ?? '') ===
            (target.customization?.color.code ?? target.variantColor?.code ?? '');
      return sameStock ? sum + item.quantity : sum;
    }, 0);
    const maxQuantity = Math.max(0, target.maxStock - otherQuantity);
    if (maxQuantity < 1) return;
    this.publish(this.snapshot.map((item) => item === target
      ? { ...item, quantity: Math.min(quantity, maxQuantity) } : item));
  }

  removeItem(productId: string, size: string, cartKey?: string): void {
    this.publish(this.snapshot.filter((item) => cartKey
      ? item.cartKey !== cartKey
      : !(item.productId === productId && item.size === size)));
  }

  clearCart(): void { this.publish([]); }

  private publish(items: CartItem[]): void {
    this.itemsSubject.next(items);
    try { localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items)); }
    catch { /* Cart remains usable for this page session if browser storage is unavailable. */ }
  }

  private readStoredCart(): CartItem[] {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((item): item is CartItem =>
          !!item && typeof item.productId === 'string' &&
          typeof item.size === 'string' && Number.isInteger(item.quantity) &&
          item.quantity > 0 && Number.isFinite(item.price) && Number.isFinite(item.maxStock) &&
          (!item.variantColor || (typeof item.variantColor.code === 'string' && /^#[0-9a-fA-F]{6}$/.test(item.variantColor.hex))) &&
          (!item.customization || (typeof item.customization.color?.code === 'string' &&
            Number.isFinite(item.customization.customFee) &&
            ['front', 'back'].includes(item.customization.placement)))
        )
        .map((item) => ({ ...item, cartKey: item.cartKey ?? `${item.productId}:${item.size}:legacy` }));
    } catch { return []; }
  }
}
