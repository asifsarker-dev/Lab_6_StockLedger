const { DiscountPricingStrategy } = require('./DiscountPricingStrategy');

class SeasonalPromoStrategy extends DiscountPricingStrategy {
  calculate(items) {
    const { subtotal } = this.calculateSubtotal(items);
    const discount = this.roundCurrency(subtotal * 0.15);
    const taxable = subtotal - discount;
    const tax = this.roundCurrency(taxable * 0.05);
    const total = this.roundCurrency(taxable + tax);

    return {
      strategyName: 'SeasonalPromoStrategy',
      subtotal: this.roundCurrency(subtotal),
      discount,
      tax,
      total
    };
  }
}

module.exports = SeasonalPromoStrategy;
