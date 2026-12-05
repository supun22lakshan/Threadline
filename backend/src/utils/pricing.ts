export interface PriceLineInput {
  basePrice: number;
  customizationFee?: number;
  quantity: number;
}

export interface PriceLineResult {
  basePrice: number;
  customizationFee: number;
  quantity: number;
  unitPrice: number;
  lineSubtotal: number;
}

export interface PriceSummary {
  items: PriceLineResult[];
  subtotal: number;
  discountRate: number;
  discountAmount: number;
  total: number;
}

const toCents = (amount: number): number => Math.round((amount + Number.EPSILON) * 100);
const fromCents = (amount: number): number => amount / 100;

export function calculatePrice(
  lines: PriceLineInput[],
  discountRate = 0,
): PriceSummary {
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new Error('At least one cart item is required');
  }
  if (!Number.isFinite(discountRate) || discountRate < 0 || discountRate > 0.8) {
    throw new Error('Discount rate must be between 0 and 0.8');
  }

  const items = lines.map((line): PriceLineResult => {
    if (!Number.isFinite(line.basePrice) || line.basePrice < 0 ||
        !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 100) {
      throw new Error('Invalid price or quantity');
    }
    const customizationFee = line.customizationFee ?? 0;
    if (!Number.isFinite(customizationFee) || customizationFee < 0 || customizationFee > 1000000) {
      throw new Error('Invalid customization fee');
    }
    const unitCents = toCents(line.basePrice) + toCents(customizationFee);
    const lineCents = unitCents * line.quantity;
    return {
      basePrice: fromCents(toCents(line.basePrice)),
      customizationFee: fromCents(toCents(customizationFee)),
      quantity: line.quantity,
      unitPrice: fromCents(unitCents),
      lineSubtotal: fromCents(lineCents),
    };
  });

  const subtotalCents = items.reduce((sum, item) => sum + toCents(item.lineSubtotal), 0);
  const discountCents = Math.min(subtotalCents, Math.round(subtotalCents * discountRate));
  return {
    items,
    subtotal: fromCents(subtotalCents),
    discountRate,
    discountAmount: fromCents(discountCents),
    total: fromCents(Math.max(0, subtotalCents - discountCents)),
  };
}
