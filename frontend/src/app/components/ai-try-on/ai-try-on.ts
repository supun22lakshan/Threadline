import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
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
      error: (error: HttpErrorResponse) => {
        const providerMessage = error.error?.message;
        this.error.set(typeof providerMessage === 'string'
          ? providerMessage
          : 'The virtual try-on service is unavailable right now. Your photo was not stored by ThreadLine. Please try again later.');
        this.loading.set(false);
      },
    });
  }

  reset(): void {
    this.photoUrl.set(null);
    this.result.set(null);
    this.error.set('');
    this.consent.set(false);
  }

  async downloadPreview(): Promise<void> {
    const preview = this.result();
    if (preview?.previewImageUrl) {
      const link = document.createElement('a');
      link.href = preview.previewImageUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.download = 'threadline-ai-outfit-preview';
      link.click();
      return;
    }

    const photoUrl = this.photoUrl();
    const garment = this.selectedProduct();
    if (!photoUrl || !garment) return;
    try {
      const loadImage = (src: string): Promise<HTMLImageElement> => new Promise((resolve, reject) => {
        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('Preview image could not be loaded'));
        image.src = src;
      });
      const [person, outfit] = await Promise.all([loadImage(photoUrl), loadImage(garment.imageUrl)]);
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 720;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas is unavailable');
      context.fillStyle = '#f8f6f1';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = '#34483d';
      context.font = 'bold 22px Arial';
      context.fillText('THREADLINE · DEMO STYLE BOARD', 48, 48);
      context.drawImage(person, 48, 82, 520, 570);
      context.drawImage(outfit, 632, 82, 520, 570);
      context.fillStyle = '#34483d';
      context.font = '18px Arial';
      context.fillText('YOUR PHOTO', 48, 690);
      context.fillText(garment.title.toUpperCase(), 632, 690);
      canvas.toBlob((blob) => {
        if (!blob) return;
        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = 'threadline-demo-style-board.png';
        link.click();
        URL.revokeObjectURL(objectUrl);
      }, 'image/png');
    } catch {
      this.error.set('This demo style board could not be downloaded. You can still view the preview on screen.');
    }
  }
}
