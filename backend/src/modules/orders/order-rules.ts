export type FulfillmentStatus = 'pending' | 'confirmed' | 'packing' | 'shipped' | 'completed' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'pending_verification' | 'paid';

export function canTransitionFulfillment(
  current: FulfillmentStatus,
  next: FulfillmentStatus,
  payment: PaymentStatus,
): boolean {
  if (current === 'pending' && next === 'confirmed') return payment === 'paid';
  if (current === 'pending' && next === 'cancelled') return payment === 'unpaid';
  if (current === 'confirmed' && next === 'packing') return true;
  if (current === 'packing' && next === 'shipped') return true;
  if (current === 'shipped' && next === 'completed') return true;
  return false;
}

export function effectiveUnitPrice(price: number, discountPrice?: number): number {
  if (!Number.isSafeInteger(price) || price < 1) throw new Error('INVALID_PRODUCT_PRICE');
  if (discountPrice === undefined) return price;
  if (!Number.isSafeInteger(discountPrice) || discountPrice < 1 || discountPrice >= price) {
    throw new Error('INVALID_PRODUCT_DISCOUNT');
  }
  return discountPrice;
}
