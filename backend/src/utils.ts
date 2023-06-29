/**
 * calculates the price of an event with a discount percentage applied
 * 
 * @param originalPrice 
 * @param discount percentage
 * @returns price
 */
export const calculateDiscountedPrice = (originalPrice: number, discount: number): number => {
  const discountedPrice = originalPrice * (1 - discount);
  const roundedPrice = Math.round(discountedPrice * 100) / 100; // Round to 2 decimal places
  return roundedPrice;
};

/**
 * Applies a flat price discount to the original price.
 * @param originalPrice 
 * @param discount The flat amount to subtract from the original price.
 * @returns price
 */
export const calculateFlatPrice = (originalPrice: number, discount: number): number => {
  const discountedPrice = originalPrice - discount;
  return Math.max(0, discountedPrice);
};

export const applyVoucher = (amount: number, voucher: any): number => {
  let new_amount = amount;
  if (voucher.flat_amount) {
    // flat reduction
    new_amount = calculateFlatPrice(amount, voucher.flat_amount);
  } else {
    if (voucher.percentage_amount) {
      //percentage
      new_amount = calculateDiscountedPrice(amount, voucher.percentage_amount);
    } else {
      // no amount -> error
      return amount;
    }
  }
  return new_amount;
};