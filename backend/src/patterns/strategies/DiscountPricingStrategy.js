class BillingValidationError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

class DiscountPricingStrategy {
  calculateSubtotal(items) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new BillingValidationError('Cart items cannot be empty', 400);
    }

    let subtotal = 0;
    let totalUnits = 0;

    for (const item of items) {
      if (
        typeof item.unitPrice !== 'number' ||
        item.unitPrice < 0 ||
        typeof item.quantity !== 'number' ||
        item.quantity <= 0
      ) {
        throw new BillingValidationError(
          'Item price and quantity must be valid non-negative numbers',
          400
        );
      }
      subtotal += item.unitPrice * item.quantity;
      totalUnits += item.quantity;
    }

    return { subtotal, totalUnits };
  }

  roundCurrency(value) {
    return Math.round(value * 100) / 100;
  }

  calculate() {
    throw new Error('calculate() must be implemented by concrete strategy');
  }
}

module.exports = { DiscountPricingStrategy, BillingValidationError };
