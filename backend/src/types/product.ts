export const PRODUCT_CATEGORIES = [
  'Men', 'Women', 'Accessories',
  'Oversized Tees', 'Hoodies & Sweatshirts', 'Casual Shirts',
  'Activewear', 'Streetwear Sets',
] as const;

export type ProductCategory = typeof PRODUCT_CATEGORIES[number];
export type ApparelSize = 'S' | 'M' | 'L' | 'XL' | string;

export interface ProductColor {
  name: string;
  hex: string;
  code: string;
}

export interface ProductVariant {
  sku: string;
  color: ProductColor;
  size: ApparelSize;
  stock: number;
  images?: string[];
}

export interface ProductImage {
  url: string;
  alt: string;
  view: 'front' | 'back' | 'side' | 'detail' | 'lifestyle';
}

export interface IProduct {
  _id?: string;
  title: string;
  description: string;
  price: number;
  category: ProductCategory;
  sizes: string[];
  imageUrl: string;
  stock: number;
  isFeatured: boolean;
  colors?: ProductColor[];
  variants?: ProductVariant[];
  images?: ProductImage[];
  material?: string;
  fit?: 'slim' | 'regular' | 'relaxed' | 'oversized';
  isNewArrival?: boolean;
  isCustomizable?: boolean;
  tags?: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreateProductDto {
  title: string;
  description: string;
  price: number;
  category: ProductCategory;
  sizes: string[];
  imageUrl: string;
  stock: number;
  isFeatured?: boolean;
  colors?: ProductColor[];
  variants?: ProductVariant[];
  images?: ProductImage[];
  material?: string;
  fit?: IProduct['fit'];
  isNewArrival?: boolean;
  isCustomizable?: boolean;
  tags?: string[];
}

export type UpdateProductDto = Partial<CreateProductDto>;
