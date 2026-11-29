class CashPaymentProcessor {
  async charge(amount) {
    if (amount <= 0) {
      return { status: 'FAILED', method: 'cash', reason: 'Amount must be positive' };
    }
    return {
      status: 'PAID',
      method: 'cash',
      transactionId: `CASH-${Date.now()}`
    };
  }
}

module.exports = CashPaymentProcessor;
