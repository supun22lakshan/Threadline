export interface CartCustomization {
  color: { name: string; hex: string; code: string };
  designAssetId?: string;
  designFileName?: string;
  placement: 'front' | 'back';
  notes?: string;
  customFee: number;
}

export interface CartItem {
  productId: string;
  cartKey?: string;
  title: string;
  price: number;
  quantity: number;
  size: string;
  imageUrl: string;
  maxStock: number;
  customization?: CartCustomization;
}
