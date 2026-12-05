import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';
import type { CartItem } from '../core/models/cart';

export interface CheckoutQuote {
  currency: 'LKR';
  tier: 'Bronze' | 'Silver' | 'Gold';
  items: Array<{
    productId: string;
    title: string;
    basePrice: number;
    customizationFee: number;
    quantity: number;
    size: string;
    colorCode: string | null;
    color: { name: string; hex: string; code: string } | null;
    notes: string | null;
    designAssetId: string | null;
    placement: 'front' | 'back' | null;
    variantSku: string | null;
  }>;
  pricing: {
    subtotal: number;
    discountRate: number;
    discountAmount: number;
    total: number;
    items: Array<{
      basePrice: number;
      customizationFee: number;
      quantity: number;
      unitPrice: number;
      lineSubtotal: number;
    }>;
  };
}

@Injectable({ providedIn: 'root' })
export class CheckoutQuoteService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  quote(items: CartItem[]): Observable<CheckoutQuote> {
    const token = this.auth.getToken();
    const headers = token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
    return this.http.post<CheckoutQuote>(`${environment.apiUrl}/checkout/quote`, {
      items: items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        size: item.size,
        colorCode: item.customization?.color.code ?? item.variantColor?.code,
        color: item.customization?.color ?? item.variantColor,
        notes: item.customization?.notes,
        variantSku: item.variantSku,
        designAssetId: item.customization?.designAssetId,
        placement: item.customization?.placement,
      })),
    }, { headers });
  }
}
