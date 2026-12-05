import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { CustomArtworkService } from '../../services/custom-artwork.service';
import type { Product, ProductColor } from '../../core/models/product';

const DEFAULT_COLORS: ProductColor[] = [
  { name: 'Forest', hex: '#34483d', code: 'forest' },
  { name: 'Ivory', hex: '#e9e4d8', code: 'ivory' },
  { name: 'Black', hex: '#242424', code: 'black' },
  { name: 'Stone', hex: '#aaa397', code: 'stone' },
  { name: 'Clay', hex: '#b8785b', code: 'clay' },
];

@Component({
  selector: 'app-custom-studio',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './custom-studio.html',
  styleUrl: './custom-studio.css',
})
export class CustomStudio implements OnInit {
  private readonly productsApi = inject(ProductService);
  private readonly cart = inject(CartService);
  private readonly auth = inject(AuthService);
  private readonly artworkApi = inject(CustomArtworkService);

  protected readonly products = signal<Product[]>([]);
  protected readonly isSignedIn = this.auth.isLoggedIn();
  protected readonly selectedProduct = signal<Product | null>(null);
  protected readonly selectedColor = signal<ProductColor>(DEFAULT_COLORS[0]);
  protected readonly selectedSize = signal('M');
  protected readonly placement = signal<'front' | 'back'>('front');
  protected readonly notes = signal('');
  protected readonly previewUrl = signal<string | null>(null);
  protected readonly fileName = signal('');
  protected readonly fileData = signal<string | null>(null);
  protected readonly error = signal('');
  protected readonly message = signal('');
  protected readonly saving = signal(false);
  protected readonly colors = DEFAULT_COLORS;
  protected readonly sizes = ['S', 'M', 'L', 'XL'];
  protected readonly customFee = 750;

  ngOnInit(): void {
    this.productsApi.getAll('All').subscribe({
      next: (items) => {
        const apparel = items.filter((item) => item.category !== 'Accessories' && item.isCustomizable !== false);
        this.products.set(apparel);
        if (apparel.length) {
          this.selectedProduct.set(apparel[0]);
          this.selectedSize.set(apparel[0].sizes.includes('M') ? 'M' : apparel[0].sizes[0] ?? 'M');
          if (apparel[0].colors?.length) this.selectedColor.set(apparel[0].colors[0]);
        }
      },
      error: () => this.error.set('We could not load garments. Please try again.'),
    });
  }

  availableColors(): ProductColor[] {
    const colors = this.selectedProduct()?.colors;
    return colors?.length ? colors : this.colors;
  }

  availableSizes(): string[] {
    const sizes = this.selectedProduct()?.sizes;
    return sizes?.length ? sizes : this.sizes;
  }

  chooseProduct(productId: string): void {
    const product = this.products().find((item) => item._id === productId);
    if (!product) return;
    this.selectedProduct.set(product);
    const availableSizes = product.sizes.length ? product.sizes : this.sizes;
    this.selectedSize.set(availableSizes.includes('M') ? 'M' : availableSizes[0]);
    this.selectedColor.set(product.colors?.[0] ?? DEFAULT_COLORS[0]);
  }

  chooseFile(event: Event): void {
    this.error.set('');
    this.message.set('');
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      this.clearFile();
      this.error.set('Use a PNG, JPEG or WebP image.');
      input.value = '';
      return;
    }
    if (file.size > 700 * 1024) {
      this.clearFile();
      this.error.set('Artwork must be 700 KB or smaller.');
      input.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      if (!result) {
        this.error.set('Unable to read this image.');
        return;
      }
      this.fileData.set(result);
      this.previewUrl.set(result);
      this.fileName.set(file.name);
    };
    reader.onerror = () => this.error.set('Unable to read this image.');
    reader.readAsDataURL(file);
  }

  clearFile(): void {
    this.fileData.set(null);
    this.previewUrl.set(null);
    this.fileName.set('');
  }

  addToBag(): void {
    const product = this.selectedProduct();
    if (!product) {
      this.error.set('Choose a garment first.');
      return;
    }
    if (!product.sizes.includes(this.selectedSize()) && product.sizes.length) {
      this.error.set('That size is not available for this garment.');
      return;
    }
    if (product.stock < 1) {
      this.error.set('This garment is currently out of stock.');
      return;
    }
    this.error.set('');
    this.message.set('');
    this.saving.set(true);

    const add = (designAssetId?: string) => {
      this.cart.addCustomizedToCart(product, this.selectedSize(), {
        color: this.selectedColor(),
        designAssetId,
        designFileName: this.fileName() || undefined,
        placement: this.placement(),
        notes: this.notes().trim().slice(0, 500) || undefined,
        customFee: designAssetId ? this.customFee : 0,
      });
      this.saving.set(false);
      this.message.set('Your custom garment has been added to your bag.');
    };

    if (this.fileData()) {
      if (!this.auth.isLoggedIn()) {
        this.saving.set(false);
        this.error.set('Please sign in before uploading artwork so it can be securely linked to your order.');
        return;
      }
      this.artworkApi.upload(this.fileData()!, this.fileName()).subscribe({
        next: (result) => add(result.artworkId),
        error: () => {
          this.saving.set(false);
          this.error.set('Artwork upload failed. Please try again.');
        },
      });
    } else {
      add();
    }
  }
}
