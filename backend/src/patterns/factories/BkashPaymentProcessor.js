class BkashPaymentProcessor {
  async charge(amount, meta = {}) {
    if (amount <= 0) {
      return { status: 'FAILED', method: 'bkash', reason: 'Amount must be positive' };
    }
    return {
      status: 'PAID',
      method: 'bkash',
      transactionId: `BKASH-${Date.now()}`,
      account: meta.phone || '01700000000'
    };
  }
}

module.exports = BkashPaymentProcessor;
