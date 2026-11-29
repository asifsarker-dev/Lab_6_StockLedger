const RegularPricingStrategy = require('../patterns/strategies/RegularPricingStrategy');
const WholesaleBulkStrategy = require('../patterns/strategies/WholesaleBulkStrategy');
const SeasonalPromoStrategy = require('../patterns/strategies/SeasonalPromoStrategy');
const TaxExemptStrategy = require('../patterns/strategies/TaxExemptStrategy');
const PaymentProcessorFactory = require('../patterns/factories/PaymentProcessorFactory');
const { BillingValidationError } = require('../patterns/strategies/DiscountPricingStrategy');

const STRATEGY_MAP = {
  regular: RegularPricingStrategy,
  wholesale: WholesaleBulkStrategy,
  promo: SeasonalPromoStrategy,
  exempt: TaxExemptStrategy
};

class BillingService {
  constructor({ paymentFactory = PaymentProcessorFactory } = {}) {
    this.paymentFactory = paymentFactory;
  }

  resolveStrategy(pricingType = 'regular') {
    const key = (pricingType || 'regular').toLowerCase().trim();
    const StrategyClass = STRATEGY_MAP[key];
    if (!StrategyClass) {
      throw new BillingValidationError(`Unsupported pricing strategy: ${pricingType}`, 400);
    }
    return new StrategyClass();
  }

  previewPricing(items, pricingType = 'regular') {
    const strategy = this.resolveStrategy(pricingType);
    return strategy.calculate(items);
  }

  async calculateAndCharge(items, pricingType = 'regular', paymentMethod = 'cash', paymentMeta = {}) {
    const breakdown = this.previewPricing(items, pricingType);
    const processor = this.paymentFactory.createProcessor(paymentMethod);
    const payment = await processor.charge(breakdown.total, paymentMeta);

    if (payment.status !== 'PAID') {
      throw new BillingValidationError(`Payment failed: ${payment.reason || 'Declined'}`, 402);
    }

    return {
      ...breakdown,
      payment
    };
  }
}

module.exports = BillingService;
