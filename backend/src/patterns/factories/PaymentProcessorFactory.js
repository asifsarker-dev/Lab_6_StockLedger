const CardPaymentProcessor = require('./CardPaymentProcessor');
const BkashPaymentProcessor = require('./BkashPaymentProcessor');
const CashPaymentProcessor = require('./CashPaymentProcessor');

const PROCESSOR_MAP = {
  card: CardPaymentProcessor,
  bkash: BkashPaymentProcessor,
  cash: CashPaymentProcessor
};

class PaymentProcessorFactory {
  static createProcessor(method) {
    const normalized = (method || '').toLowerCase().trim();
    const ProcessorClass = PROCESSOR_MAP[normalized];
    if (!ProcessorClass) {
      const err = new Error(`Unsupported payment method: ${method}`);
      err.statusCode = 400;
      throw err;
    }
    return new ProcessorClass();
  }
}

module.exports = PaymentProcessorFactory;
