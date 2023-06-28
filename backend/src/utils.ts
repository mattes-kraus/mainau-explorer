/**
 * calculates the price of an event with a discount percentage applied
 * 
 * @param originalPrice 
 * @param discount percentage
 * @returns price
 */
export function calculateDiscountedPrice(originalPrice: number, discount: number): number {
    const discountedPrice = originalPrice * (1 - discount);
    const roundedPrice = Math.round(discountedPrice * 100) / 100; // Round to 2 decimal places
    return roundedPrice;
}

/**
 * Applies a flat price discount to the original price.
 * @param originalPrice 
 * @param discount The flat amount to subtract from the original price.
 * @returns price
 */
export function calculateFlatPrice(originalPrice: number, discount: number): number {
    const discountedPrice = originalPrice - discount;
    return Math.max(0, discountedPrice);
  }