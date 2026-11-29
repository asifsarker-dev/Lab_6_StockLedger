const { DiscountPricingStrategy } = require('./DiscountPricingStrategy');

class TaxExemptStrategy extends DiscountPricingStrategy {
  calculate(items) {
    const { subtotal } = this.calculateSubtotal(items);
    return {
      strategyName: 'TaxExemptStrategy',
      subtotal: this.roundCurrency(subtotal),
      discount: 0,
      tax: 0,
      total: this.roundCurrency(subtotal)
    };
  }
}

module.exports = TaxExemptStrategy;
