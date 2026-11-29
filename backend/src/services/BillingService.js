// Initial draft: uses hardcoded if/else logic (to be refactored to Strategy + Factory in PR review)
class BillingService {
  calculateAndCharge(items, pricingType, paymentMethod) {
    let subtotal = 0;
    for (const item of items) {
      subtotal += item.unitPrice * item.quantity;
    }

    let discount = 0;
    if (pricingType === 'wholesale') {
      discount = subtotal * 0.1;
    } else if (pricingType === 'promo') {
      discount = subtotal * 0.15;
    }

    const tax = pricingType === 'exempt' ? 0 : (subtotal - discount) * 0.05;
    const total = subtotal - discount + tax;

    return {
      subtotal,
      discount,
      tax,
      total,
      paymentStatus: 'PAID',
      method: paymentMethod
    };
  }
}

module.exports = BillingService;
