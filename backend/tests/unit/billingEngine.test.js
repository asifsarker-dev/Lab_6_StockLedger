const RegularPricingStrategy = require('../../src/patterns/strategies/RegularPricingStrategy');
const WholesaleBulkStrategy = require('../../src/patterns/strategies/WholesaleBulkStrategy');
const SeasonalPromoStrategy = require('../../src/patterns/strategies/SeasonalPromoStrategy');
const TaxExemptStrategy = require('../../src/patterns/strategies/TaxExemptStrategy');
const PaymentProcessorFactory = require('../../src/patterns/factories/PaymentProcessorFactory');
const BillingService = require('../../src/services/BillingService');

describe('Billing Engine: Strategy & Factory Pattern TDD Tests', () => {
  const sampleItems = [
    { name: 'Barcode Scanner', unitPrice: 1000, quantity: 2 },
    { name: 'Thermal Paper', unitPrice: 100, quantity: 10 }
  ];

  describe('DiscountPricingStrategy implementations', () => {
    test('RegularPricingStrategy applies 0% discount and 5% VAT', () => {
      const strategy = new RegularPricingStrategy();
      const result = strategy.calculate(sampleItems);

      expect(result.subtotal).toBe(3000);
      expect(result.discount).toBe(0);
      expect(result.tax).toBe(150);
      expect(result.total).toBe(3150);
    });

    test('WholesaleBulkStrategy applies 10% discount when total quantity >= 10 (BVA)', () => {
      const strategy = new WholesaleBulkStrategy();
      const bulkResult = strategy.calculate(sampleItems); // 12 units
      expect(bulkResult.discount).toBe(300);
      expect(bulkResult.tax).toBe(135);
      expect(bulkResult.total).toBe(2835);

      const smallResult = strategy.calculate([{ name: 'Scanner', unitPrice: 1000, quantity: 9 }]);
      expect(smallResult.discount).toBe(0);
      expect(smallResult.total).toBe(1050);
    });

    test('SeasonalPromoStrategy applies 15% discount and 5% VAT', () => {
      const strategy = new SeasonalPromoStrategy();
      const result = strategy.calculate([{ name: 'Item', unitPrice: 200, quantity: 5 }]);

      expect(result.subtotal).toBe(1000);
      expect(result.discount).toBe(150);
      expect(result.tax).toBe(42.5);
      expect(result.total).toBe(892.5);
    });

    test('TaxExemptStrategy applies 0% discount and 0% VAT', () => {
      const strategy = new TaxExemptStrategy();
      const result = strategy.calculate([{ name: 'Medical Kit', unitPrice: 500, quantity: 2 }]);

      expect(result.subtotal).toBe(1000);
      expect(result.discount).toBe(0);
      expect(result.tax).toBe(0);
      expect(result.total).toBe(1000);
    });

    test('rejects empty items or negative unitPrice/quantity (BVA)', () => {
      const strategy = new RegularPricingStrategy();
      expect(() => strategy.calculate([])).toThrow('Cart items cannot be empty');
      expect(() => strategy.calculate([{ unitPrice: -1, quantity: 1 }])).toThrow(
        'Item price and quantity must be valid non-negative numbers'
      );
      expect(() => strategy.calculate([{ unitPrice: 100, quantity: 0 }])).toThrow(
        'Item price and quantity must be valid non-negative numbers'
      );
    });
  });

  describe('PaymentProcessorFactory', () => {
    test('creates Card, bKash, and Cash processors and rejects unknown method', async () => {
      const card = PaymentProcessorFactory.createProcessor('card');
      const bkash = PaymentProcessorFactory.createProcessor('bkash');
      const cash = PaymentProcessorFactory.createProcessor('cash');

      const cardRes = await card.charge(500, { last4: '4242' });
      const bkashRes = await bkash.charge(500, { phone: '01700000000' });
      const cashRes = await cash.charge(500);

      expect(cardRes.method).toBe('card');
      expect(cardRes.status).toBe('PAID');
      expect(bkashRes.method).toBe('bkash');
      expect(cashRes.method).toBe('cash');

      expect(() => PaymentProcessorFactory.createProcessor('crypto')).toThrow(
        'Unsupported payment method: crypto'
      );
    });
  });

  describe('BillingService with Mocked Payment Factory', () => {
    test('delegates calculation to strategy and charges via factory processor', async () => {
      const mockProcessor = {
        charge: jest.fn().mockResolvedValue({
          status: 'PAID',
          method: 'bkash',
          transactionId: 'BKASH-MOCK-1'
        })
      };
      const mockFactory = {
        createProcessor: jest.fn().mockReturnValue(mockProcessor)
      };

      const billingService = new BillingService({ paymentFactory: mockFactory });
      const result = await billingService.calculateAndCharge(sampleItems, 'wholesale', 'bkash', {
        phone: '01711111111'
      });

      expect(mockFactory.createProcessor).toHaveBeenCalledWith('bkash');
      expect(mockProcessor.charge).toHaveBeenCalledWith(2835, { phone: '01711111111' });
      expect(result.total).toBe(2835);
      expect(result.payment.transactionId).toBe('BKASH-MOCK-1');
    });

    test('throws 402 when payment processor fails', async () => {
      const mockProcessor = {
        charge: jest.fn().mockResolvedValue({
          status: 'FAILED',
          method: 'card',
          reason: 'Card declined'
        })
      };
      const billingService = new BillingService({
        paymentFactory: { createProcessor: () => mockProcessor }
      });

      await expect(
        billingService.calculateAndCharge(sampleItems, 'regular', 'card')
      ).rejects.toMatchObject({
        statusCode: 402,
        message: 'Payment failed: Card declined'
      });
    });
  });
});
