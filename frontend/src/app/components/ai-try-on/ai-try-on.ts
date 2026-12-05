import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { TryOnService, TryOnResponse } from '../../services/try-on.service';
import { AuthService } from '../../services/auth.service';
import type { Product } from '../../core/models/product';

@Component({
  selector: 'app-ai-try-on',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './ai-try-on.html',
  styleUrl: './ai-try-on.css',
})
export class AiTryOn implements OnInit {
  private readonly productsApi = inject(ProductService);
  private readonly tryOnApi = inject(TryOnService);
  private readonly auth = inject(AuthService);

  protected readonly products = signal<Product[]>([]);
  protected readonly selectedProduct = signal<Product | null>(null);
  protected readonly photoUrl = signal<string | null>(null);
  protected readonly result = signal<TryOnResponse | null>(null);
  protected readonly consent = signal(false);
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected readonly isSignedIn = this.auth.isLoggedIn();

  ngOnInit(): void {
    this.productsApi.getAll('All').subscribe({
      next: (items) => {
        const apparel = items.filter((item) => item.category !== 'Accessories');
        this.products.set(apparel);
        this.selectedProduct.set(apparel[0] ?? null);
      },
      error: () => this.error.set('Unable to load outfits right now.'),
    });
  }

  chooseProduct(productId: string): void {
    this.selectedProduct.set(this.products().find((product) => product._id === productId) ?? null);
  }

  choosePhoto(event: Event): void {
    this.error.set('');
    this.result.set(null);
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      this.error.set('Choose a PNG, JPEG or WebP photo.');
      input.value = '';
      return;
    }
    if (file.size > 700 * 1024) {
      this.error.set('Photo must be 700 KB or smaller.');
      input.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => this.photoUrl.set(typeof reader.result === 'string' ? reader.result : null);
    reader.onerror = () => this.error.set('Unable to read the selected photo.');
    reader.readAsDataURL(file);
  }

  generatePreview(): void {
    const garment = this.selectedProduct();
    if (!this.isSignedIn) { this.error.set('Please sign in to use outfit preview.'); return; }
    if (!this.consent()) { this.error.set('Please confirm photo processing consent.'); return; }
    if (!this.photoUrl()) { this.error.set('Upload a photo first.'); return; }
    if (!garment) { this.error.set('Choose an outfit first.'); return; }
    this.loading.set(true);
    this.error.set('');
    this.result.set(null);
    this.tryOnApi.preview(this.photoUrl()!, garment.imageUrl, garment.title).subscribe({
      next: (result) => { this.result.set(result); this.loading.set(false); },
      error: () => { this.error.set('Preview failed. Your photo was not stored by ThreadLine. Please try again.'); this.loading.set(false); },
    });
  }

  reset(): void {
    this.photoUrl.set(null);
    this.result.set(null);
    this.error.set('');
    this.consent.set(false);
  }

  downloadPreview(): void {
    const url = this.result()?.previewImageUrl;
    if (!url) return;
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.download = 'threadline-outfit-preview';
    link.click();
  }
}
