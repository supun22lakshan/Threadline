import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { PRODUCT_CATEGORIES } from '../../core/models/product';
import type { Product, ProductCategory, ProductColor } from '../../core/models/product';

type SortOption = 'price-asc' | 'price-desc';
type CategoryFilter = ProductCategory | 'All';
type CatalogTab = 'new' | 'all';

@Component({
  selector: 'app-product-catalog',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './product-catalog.html',
  styleUrl: './product-catalog.css',
})
export class ProductCatalog implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly products = signal<Product[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly activeTab = signal<CatalogTab>('all');
  protected readonly sortOption = signal<SortOption>('price-asc');
  protected readonly expandedCardId = signal<string | null>(null);
  protected readonly minPrice = signal<number | null>(null);
  protected readonly maxPrice = signal<number | null>(null);
  protected readonly sizeFilter = signal('All');
  protected readonly colorFilter = signal('All');
  protected readonly customizableOnly = signal(false);
  protected categoryFilter: CategoryFilter = 'All';
  protected selectedSizes = new Map<string, string>();
  protected selectedColors = new Map<string, string>();

  protected readonly displayedProducts = computed(() => {
    let list = [...this.products()];
    if (this.activeTab() === 'new') list = list.filter((product) => product.isNewArrival || product.isFeatured);
    if (this.minPrice() !== null) list = list.filter((product) => product.price >= this.minPrice()!);
    if (this.maxPrice() !== null) list = list.filter((product) => product.price <= this.maxPrice()!);
    if (this.sizeFilter() !== 'All') list = list.filter((product) => product.sizes.includes(this.sizeFilter()));
    if (this.colorFilter() !== 'All') list = list.filter((product) => product.colors?.some((color) => color.code === this.colorFilter()));
    if (this.customizableOnly()) list = list.filter((product) => product.isCustomizable === true);
    list.sort((a, b) => this.sortOption() === 'price-asc' ? a.price - b.price : b.price - a.price);
    return list;
  });

  protected readonly categories: CategoryFilter[] = ['All', ...PRODUCT_CATEGORIES];

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const cat = params['category'] as CategoryFilter | undefined;
      this.categoryFilter = cat && this.categories.includes(cat) ? cat : 'All';
      this.activeTab.set(params['tab'] === 'new' ? 'new' : 'all');
      this.loadProducts();
    });
  }

  setTab(tab: CatalogTab): void { this.activeTab.set(tab); }

  scrollToCollection(): void {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  handleImageError(event: Event): void {
    const image = event.target as HTMLImageElement;
    if (image.dataset['fallbackApplied']) return;
    image.dataset['fallbackApplied'] = 'true';
    image.src = '/assets/images/threadline-garment-placeholder.svg';
  }

  onCategoryChange(): void {
    this.router.navigate([], {
      queryParams: { category: this.categoryFilter === 'All' ? null : this.categoryFilter },
      queryParamsHandling: 'merge',
    });
  }

  loadProducts(): void {
    this.loading.set(true);
    this.error.set(null);
    this.productService.getAll(this.categoryFilter).subscribe({
      next: (data) => {
        this.products.set(data);
        data.forEach((product) => {
          if (!this.selectedSizes.has(product._id) && product.sizes.length) this.selectedSizes.set(product._id, product.sizes[0]);
          const colors = this.availableColors(product);
          if (!this.selectedColors.has(product._id) && colors.length) this.selectedColors.set(product._id, colors[0].code);
        });
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Unable to load products. Please refresh the page or try again shortly.');
        this.loading.set(false);
      },
    });
  }

  getSelectedSize(product: Product): string {
    return this.selectedSizes.get(product._id) ?? product.sizes[0] ?? '';
  }

  setSelectedSize(productId: string, size: string): void { this.selectedSizes.set(productId, size); }

  availableColors(product: Product): ProductColor[] {
    if (product.colors?.length) return product.colors;
    const variants = product.variants ?? [];
    return [...new Map(variants.map((variant) => [variant.color.code, variant.color])).values()];
  }

  getSelectedColor(product: Product): ProductColor | null {
    return this.availableColors(product).find((color) => color.code === this.selectedColors.get(product._id)) ?? null;
  }

  setSelectedColor(productId: string, colorCode: string): void { this.selectedColors.set(productId, colorCode); }

  quickAdd(product: Product, event: Event): void {
    event.stopPropagation();
    if ((product.sizes.length > 1 || this.availableColors(product).length > 0) && this.expandedCardId() !== product._id) {
      this.expandedCardId.set(product._id);
      return;
    }
    this.addToCart(product);
    this.expandedCardId.set(null);
  }

  addToCart(product: Product): void {
    const size = this.getSelectedSize(product);
    if (!size || product.stock === 0) return;
    const color = this.getSelectedColor(product);
    if (product.variants?.length && color) this.cartService.addVariantToCart(product, size, color);
    else this.cartService.addToCart(product, size);
  }

  sizesLabel(product: Product): string {
    const count = product.sizes.length;
    return count === 1 ? '1 size available' : `${count} sizes available`;
  }
}