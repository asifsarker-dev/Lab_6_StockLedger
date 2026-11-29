const { DiscountPricingStrategy } = require('./DiscountPricingStrategy');

class WholesaleBulkStrategy extends DiscountPricingStrategy {
  calculate(items) {
    const { subtotal, totalUnits } = this.calculateSubtotal(items);
    const discount = totalUnits >= 10 ? this.roundCurrency(subtotal * 0.1) : 0;
    const taxable = subtotal - discount;
    const tax = this.roundCurrency(taxable * 0.05);
    const total = this.roundCurrency(taxable + tax);

    return {
      strategyName: 'WholesaleBulkStrategy',
      subtotal: this.roundCurrency(subtotal),
      discount,
      tax,
      total
    };
  }
}

module.exports = WholesaleBulkStrategy;
