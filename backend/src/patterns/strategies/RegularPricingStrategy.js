const { DiscountPricingStrategy } = require('./DiscountPricingStrategy');

class RegularPricingStrategy extends DiscountPricingStrategy {
  calculate(items) {
    const { subtotal } = this.calculateSubtotal(items);
    const discount = 0;
    const tax = this.roundCurrency(subtotal * 0.05);
    const total = this.roundCurrency(subtotal + tax);

    return {
      strategyName: 'RegularPricingStrategy',
      subtotal: this.roundCurrency(subtotal),
      discount,
      tax,
      total
    };
  }
}

module.exports = RegularPricingStrategy;
