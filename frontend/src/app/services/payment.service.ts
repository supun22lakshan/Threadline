import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import type { CheckoutRequest, CheckoutResponse, PaymentStatusResponse } from '../core/models/order';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private readonly http = inject(HttpClient);

  checkout(payload: CheckoutRequest): Observable<CheckoutResponse> {
    return this.http.post<CheckoutResponse>(`${environment.apiUrl}/payments/checkout`, payload);
  }

  getStatus(orderId: string): Observable<PaymentStatusResponse> {
    return this.http.get<PaymentStatusResponse>(
      `${environment.apiUrl}/payments/status/${encodeURIComponent(orderId)}`
    );
  }

  submitPayHereForm(payhere: CheckoutResponse['payhere'], checkoutUrl: string): void {
    const allowedHosts = ['sandbox.payhere.lk', 'www.payhere.lk'];
    const target = new URL(checkoutUrl);
    if (target.protocol !== 'https:' || !allowedHosts.includes(target.hostname)) {
      throw new Error('Invalid payment gateway URL');
    }

    const form = document.createElement('form');
    form.method = 'POST';
    form.action = target.toString();
    form.style.display = 'none';

    Object.entries(payhere).forEach(([key, value]) => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = key;
      input.value = String(value);
      form.appendChild(input);
    });

    document.body.appendChild(form);
    form.submit();
  }
}
