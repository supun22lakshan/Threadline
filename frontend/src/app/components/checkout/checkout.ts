import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { CheckoutQuoteService, CheckoutQuote } from '../../services/checkout-quote.service';

@Component({
  selector: 'app-checkout',
  imports: [CommonModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout implements OnInit {
  private readonly cartService = inject(CartService);
  private readonly auth = inject(AuthService);
  private readonly quoteService = inject(CheckoutQuoteService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly cartItems$ = this.cartService.items$;
  protected readonly cartTotal$ = this.cartService.total$;
  protected readonly quote = signal<CheckoutQuote | null>(null);
  protected readonly quoteLoading = signal(false);
  protected readonly quoteError = signal('');

  ngOnInit(): void {
    this.cartService.items$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((items) => {
      this.quote.set(null);
      this.quoteError.set('');
      if (!items.length || !this.auth.isLoggedIn()) return;
      this.quoteLoading.set(true);
      this.quoteService.quote(items).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: (quote) => { this.quote.set(quote); this.quoteLoading.set(false); },
        error: () => {
          this.quoteError.set('We could not verify stock or member pricing right now. The local subtotal is shown until the server quote is available.');
          this.quoteLoading.set(false);
        },
      });
    });
  }
}