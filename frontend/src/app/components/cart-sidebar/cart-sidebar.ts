import { Component, inject, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-cart-sidebar',
  imports: [CommonModule, RouterLink],
  templateUrl: './cart-sidebar.html',
  styleUrl: './cart-sidebar.css',
})
export class CartSidebar {
  private readonly cartService = inject(CartService);

  readonly open = input(false);
  readonly closed = output<void>();

  protected readonly items$ = this.cartService.items$;
  protected readonly total$ = this.cartService.total$;

  handleImageError(event: Event): void {
    const image = event.target as HTMLImageElement;
    if (image.dataset['fallbackApplied']) return;
    image.dataset['fallbackApplied'] = 'true';
    image.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 150"><rect width="120" height="150" fill="#e9e7df"/><path d="M25 95h70" stroke="#9ba99b" stroke-width="3"/><text x="60" y="120" text-anchor="middle" fill="#526456" font-family="Georgia,serif" font-size="10">ThreadLine</text></svg>'
    );
  }

  close(): void {
    this.closed.emit();
  }

  updateQty(productId: string, size: string, quantity: number, cartKey?: string): void {
    this.cartService.updateQuantity(productId, size, quantity, cartKey);
  }

  remove(productId: string, size: string, cartKey?: string): void {
    this.cartService.removeItem(productId, size, cartKey);
  }
}