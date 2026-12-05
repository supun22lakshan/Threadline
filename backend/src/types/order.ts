export type PaymentStatus = 'Pending' | 'Paid' | 'Failed';
export type InventoryStatus = 'Pending' | 'Deducted' | 'Insufficient';

export interface OrderCustomization {
  color: { name: string; hex: string; code: string };
  size: string;
  designUrl?: string;
  designAssetId?: string;
  placement: 'front' | 'back';
  notes?: string;
  customFee: number;
}

export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  size: string;
  customization?: OrderCustomization;
  variantSku?: string;
  lineSubtotal?: number;
}

export interface OrderPriceBreakdown {
  subtotal: number;
  loyaltyDiscountRate: number;
  loyaltyDiscountAmount: number;
  couponDiscountAmount: number;
  total: number;
}

export interface BillingDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
}

export interface DeliveryDetails {
  shippingAddress: string;
  shippingCity: string;
}

export interface IOrder {
  _id?: string;
  orderId: string;
  items: OrderItem[];
  totalAmount: number;
  priceBreakdown?: OrderPriceBreakdown;
  loyaltyTier?: 'Bronze' | 'Silver' | 'Gold';
  pointsEarned?: number;
  paymentStatus: PaymentStatus;
  inventoryStatus: InventoryStatus;
  billingDetails: BillingDetails;
  deliveryDetails: DeliveryDetails;
  fulfillmentStatus?: 'Pending' | 'Design Review' | 'Approved' | 'Production' | 'Quality Check' | 'Dispatched' | 'Delivered' | 'Cancelled';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CheckoutCartItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  size: string;
  customization?: OrderCustomization;
  variantSku?: string;
}

export interface CheckoutRequestBody {
  items: CheckoutCartItem[];
  billingDetails: BillingDetails;
  deliveryDetails: DeliveryDetails;
  couponCode?: string;
}

export interface PayHereCheckoutPayload {
  merchant_id: string;
  return_url: string;
  cancel_url: string;
  notify_url: string;
  order_id: string;
  items: string;
  currency: string;
  amount: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  delivery_address: string;
  delivery_city: string;
  hash: string;
}
