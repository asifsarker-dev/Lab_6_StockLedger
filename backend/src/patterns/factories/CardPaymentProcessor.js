class CardPaymentProcessor {
  async charge(amount, meta = {}) {
    if (amount <= 0) {
      return { status: 'FAILED', method: 'card', reason: 'Amount must be positive' };
    }
    return {
      status: 'PAID',
      method: 'card',
      transactionId: `CARD-${Date.now()}`,
      last4: meta.last4 || '0000'
    };
  }
}

module.exports = CardPaymentProcessor;
