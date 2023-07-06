/**
 * calculates the price of an event with a discount percentage applied
 * 
 * @param originalPrice 
 * @param discount percentage
 * @returns price
 */
export const calculateDiscountedPrice = (originalPrice: number, discount: number): number => {
  const discountedPrice = originalPrice * (1 - (discount/100));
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

/**
 * Applies a Voucher to a price taking different voucher types into account
 * @param amount original price
 * @param voucher object
 * @returns price
 */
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

/**
 * calculates total price of purchase taking ticket types and voucher into account.
 * @param amount original price of event ticket 
 * @param voucher 
 * @param num_infant 
 * @param num_child 
 * @param num_adult 
 * @param num_senior 
 * @param num_reduced 
 */
export const calculateTotalPrice = (amount: number, voucher: any, num_infant: number, num_child: number, num_adult: number, num_senior: number, num_reduced: number): number => {
  const discounts = {
    infant: 0.30,
    child: 0.20,
    adult: 0.00,
    senior: 0.10,
    reduced: 0.15
  };

  let total =
  Math.round(amount * (1 - discounts.infant) * num_infant * 100) / 100 +
  Math.round(amount * (1 - discounts.child) * num_child * 100) / 100 +
  Math.round(amount * (1 - discounts.adult) * num_adult * 100) / 100 +
  Math.round(amount * (1 - discounts.senior) * num_senior * 100) / 100 +
  Math.round(amount * (1 - discounts.reduced) * num_reduced * 100) / 100;

  //apply voucher if present
  if (voucher) {
    total = applyVoucher(total, voucher);
  }

  return total;
};