import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import type { Product, ProductColor, ProductImage } from '../../core/models/product';

@Component({
  selector: 'app-product-details',
  imports: [CommonModule, RouterLink],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css',
})
export class ProductDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly productsApi = inject(ProductService);
  private readonly cart = inject(CartService);

  protected readonly product = signal<Product | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly selectedSize = signal('');
  protected readonly selectedColorCode = signal('');
  protected readonly selectedImageIndex = signal(0);
  protected readonly added = signal(false);

  protected readonly gallery = computed<ProductImage[]>(() => {
    const product = this.product();
    if (!product) return [];
    return product.images?.length ? product.images : [{ url: product.imageUrl, alt: product.title, view: 'front' }];
  });

  protected readonly colors = computed<ProductColor[]>(() => {
    const product = this.product();
    if (!product) return [];
    if (product.colors?.length) return product.colors;
    return [...new Map((product.variants ?? []).map((variant) => [variant.color.code, variant.color])).values()];
  });

  protected readonly selectedColor = computed(() =>
    this.colors().find((color) => color.code === this.selectedColorCode()) ?? null
  );

  protected readonly sizes = computed(() => {
    const product = this.product();
    if (!product) return [];
    if (product.variants?.length && this.selectedColorCode()) {
      return product.variants
        .filter((variant) => variant.color.code === this.selectedColorCode() && variant.stock > 0)
        .map((variant) => variant.size);
    }
    return product.sizes;
  });

  protected readonly currentImage = computed(() => this.gallery()[this.selectedImageIndex()] ?? null);

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (!id) { this.error.set('Product not found.'); this.loading.set(false); return; }
      this.loading.set(true);
      this.productsApi.getById(id).subscribe({
        next: (product) => {
          this.product.set(product);
          this.selectedColorCode.set(this.colors()[0]?.code ?? '');
          const sizes = product.sizes;
          this.selectedSize.set(sizes.includes('M') ? 'M' : sizes[0] ?? '');
          this.loading.set(false);
        },
        error: () => { this.error.set('This product could not be found.'); this.loading.set(false); },
      });
    });
  }

  selectColor(color: ProductColor): void {
    this.selectedColorCode.set(color.code);
    const available = this.sizes();
    if (!available.includes(this.selectedSize())) this.selectedSize.set(available[0] ?? '');
  }

  addToBag(): void {
    const product = this.product();
    if (!product || !this.selectedSize()) return;
    const color = this.selectedColor();
    if (product.variants?.length && color) this.cart.addVariantToCart(product, this.selectedSize(), color);
    else this.cart.addToCart(product, this.selectedSize());
    this.added.set(true);
  }
}
