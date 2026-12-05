import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { PaymentService } from '../../services/payment.service';

type ResultState = 'checking' | 'paid' | 'pending' | 'failed' | 'error';

@Component({
  selector: 'app-checkout-success',
  imports: [CommonModule, RouterLink],
  template: `
    <section class="tl-container result-page">
      @if (state() === 'checking') {
        <div class="result-icon">…</div>
        <h1 class="result-title">Checking your payment</h1>
        <p class="result-text">Please wait while we confirm your order with the payment provider.</p>
      } @else if (state() === 'paid') {
        <div class="result-icon">✓</div>
        <h1 class="result-title">Payment confirmed</h1>
        <p class="result-text">Thank you. Your order has been recorded successfully.</p>
        @if (inventoryIssue()) {
          <p class="result-text">Your payment is confirmed, but stock needs a manual fulfilment check. Please contact the store with your order reference.</p>
        }
        <p class="result-text">Order reference: {{ orderId() }}</p>
        <a routerLink="/" class="btn-primary" style="margin-top: 2rem">Continue shopping</a>
      } @else if (state() === 'pending') {
        <div class="result-icon">…</div>
        <h1 class="result-title">Payment is processing</h1>
        <p class="result-text">The payment provider has not confirmed this order yet. Check again in a moment.</p>
        <button type="button" class="btn-primary" style="margin-top: 2rem" (click)="checkStatus()">Check again</button>
      } @else if (state() === 'failed') {
        <div class="result-icon">!</div>
        <h1 class="result-title">Payment not completed</h1>
        <p class="result-text">Your payment was not confirmed. Your cart has been kept so you can try again.</p>
        <a routerLink="/checkout" class="btn-primary" style="margin-top: 2rem">Return to checkout</a>
      } @else {
        <div class="result-icon">!</div>
        <h1 class="result-title">Unable to verify payment</h1>
        <p class="result-text">We could not check this order. Your cart has not been cleared. Please try again.</p>
        <button type="button" class="btn-primary" style="margin-top: 2rem" (click)="checkStatus()">Retry verification</button>
      }
    </section>
  `,
})
export class CheckoutSuccess implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly paymentService = inject(PaymentService);
  private readonly cartService = inject(CartService);

  protected readonly state = signal<ResultState>('checking');
  protected readonly orderId = signal('');
  protected readonly inventoryIssue = signal(false);

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const orderId = params.get('order_id') ?? '';
      this.orderId.set(orderId);
      if (!orderId) {
        this.state.set('error');
        return;
      }
      this.checkStatus();
    });
  }

  checkStatus(): void {
    const orderId = this.orderId();
    if (!orderId) {
      this.state.set('error');
      return;
    }

    this.state.set('checking');
    this.paymentService.getStatus(orderId).subscribe({
      next: (result) => {
        if (result.paymentStatus === 'Paid') {
          this.cartService.clearCart();
          this.inventoryIssue.set(result.inventoryStatus === 'Insufficient');
          this.state.set('paid');
        } else if (result.paymentStatus === 'Failed') {
          this.state.set('failed');
        } else {
          this.state.set('pending');
        }
      },
      error: () => this.state.set('error'),
    });
  }
}
