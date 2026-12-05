import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';
import type { CartItem } from '../core/models/cart';
import type { Product } from '../core/models/product';

const CART_STORAGE_KEY = 'threadline-cart';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly itemsSubject = new BehaviorSubject<CartItem[]>(this.readStoredCart());

  readonly items$ = this.itemsSubject.asObservable();
  readonly count$ = this.items$.pipe(
    map((items) => items.reduce((sum, item) => sum + item.quantity, 0))
  );
  readonly total$ = this.items$.pipe(
    map((items) => items.reduce((sum, item) => sum + item.price * item.quantity, 0))
  );

  get snapshot(): CartItem[] {
    return this.itemsSubject.getValue();
  }

  addToCart(product: Product, size: string, quantity = 1): void {
    if (!size || product.stock < 1 || !Number.isInteger(quantity) || quantity < 1) return;

    const items = [...this.snapshot];
    const quantityInOtherSizes = items.reduce(
      (sum, item) => item.productId === product._id && item.size !== size
        ? sum + item.quantity
        : sum,
      0
    );
    const maxQuantityForSize = Math.max(0, product.stock - quantityInOtherSizes);
    if (maxQuantityForSize < 1) return;

    const existingIndex = items.findIndex(
      (item) => item.productId === product._id && item.size === size
    );

    if (existingIndex >= 0) {
      const existing = items[existingIndex];
      items[existingIndex] = {
        ...existing,
        quantity: Math.min(existing.quantity + quantity, maxQuantityForSize),
        maxStock: product.stock,
        price: product.price,
        title: product.title,
        imageUrl: product.imageUrl,
      };
    } else {
      items.push({
        productId: product._id,
        title: product.title,
        price: product.price,
        quantity: Math.min(quantity, maxQuantityForSize),
        size,
        imageUrl: product.imageUrl,
        maxStock: product.stock,
      });
    }

    this.publish(items);
  }

  updateQuantity(productId: string, size: string, quantity: number): void {
    if (!Number.isInteger(quantity) || quantity < 1) return;
    const target = this.snapshot.find(
      (item) => item.productId === productId && item.size === size
    );
    if (!target) return;

    const quantityInOtherSizes = this.snapshot.reduce(
      (sum, item) => item.productId === productId && item.size !== size
        ? sum + item.quantity
        : sum,
      0
    );
    const maxQuantityForSize = target.maxStock - quantityInOtherSizes;
    if (maxQuantityForSize < 1) return;

    const items = this.snapshot.map((item) =>
      item.productId === productId && item.size === size
        ? { ...item, quantity: Math.min(quantity, maxQuantityForSize) }
        : item
    );
    this.publish(items);
  }

  removeItem(productId: string, size: string): void {
    this.publish(
      this.snapshot.filter((item) => !(item.productId === productId && item.size === size))
    );
  }

  clearCart(): void {
    this.publish([]);
  }

  private publish(items: CartItem[]): void {
    this.itemsSubject.next(items);
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Cart remains usable for this page session if browser storage is unavailable.
    }
  }

  private readStoredCart(): CartItem[] {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((item): item is CartItem =>
        !!item &&
        typeof item.productId === 'string' &&
        typeof item.size === 'string' &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        Number.isFinite(item.price) &&
        Number.isFinite(item.maxStock)
      );
    } catch {
      return [];
    }
  }
}
