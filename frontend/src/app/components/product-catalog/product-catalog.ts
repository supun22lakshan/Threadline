import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import type { Product, ProductCategory } from '../../core/models/product';

type SortOption = 'price-asc' | 'price-desc';
type CategoryFilter = ProductCategory | 'All';
type CatalogTab = 'new' | 'all';

@Component({
  selector: 'app-product-catalog',
  imports: [CommonModule, FormsModule],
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

  protected categoryFilter: CategoryFilter = 'All';
  protected selectedSizes = new Map<string, string>();

  protected readonly displayedProducts = computed(() => {
    let list = [...this.products()];

    if (this.activeTab() === 'new') {
      list = list.filter((product) => product.isFeatured);
    }

    list.sort((a, b) =>
      this.sortOption() === 'price-asc' ? a.price - b.price : b.price - a.price
    );
    return list;
  });

  protected readonly categories: CategoryFilter[] = ['All', 'Men', 'Women', 'Accessories'];

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const cat = params['category'] as CategoryFilter | undefined;
      this.categoryFilter = cat && this.categories.includes(cat) ? cat : 'All';
      this.loadProducts();
    });
  }

  setTab(tab: CatalogTab): void {
    this.activeTab.set(tab);
  }

  scrollToCollection(): void {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  handleImageError(event: Event): void {
    const image = event.target as HTMLImageElement;
    if (image.dataset['fallbackApplied']) return;
    image.dataset['fallbackApplied'] = 'true';
    image.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800"><rect width="600" height="800" fill="#e9e7df"/><path d="M180 500c50-110 190-110 240 0" fill="none" stroke="#9ba99b" stroke-width="8" stroke-linecap="round"/><circle cx="300" cy="310" r="70" fill="none" stroke="#9ba99b" stroke-width="8"/><text x="300" y="650" text-anchor="middle" fill="#526456" font-family="Georgia,serif" font-size="34">ThreadLine</text></svg>'
    );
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
          if (!this.selectedSizes.has(product._id) && product.sizes.length) {
            this.selectedSizes.set(product._id, product.sizes[0]);
          }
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

  setSelectedSize(productId: string, size: string): void {
    this.selectedSizes.set(productId, size);
  }

  quickAdd(product: Product, event: Event): void {
    event.stopPropagation();
    if (product.sizes.length > 1 && this.expandedCardId() !== product._id) {
      this.expandedCardId.set(product._id);
      return;
    }
    this.addToCart(product);
    this.expandedCardId.set(null);
  }

  addToCart(product: Product): void {
    const size = this.getSelectedSize(product);
    if (!size || product.stock === 0) return;
    this.cartService.addToCart(product, size);
  }

  sizesLabel(product: Product): string {
    const count = product.sizes.length;
    return count === 1 ? '1 size available' : `${count} sizes available`;
  }
}