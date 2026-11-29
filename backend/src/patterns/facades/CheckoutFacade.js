class CheckoutFacade {
  constructor({ inventoryService, billingService, invoiceRepo, notificationService }) {
    this.inventoryService = inventoryService;
    this.billingService = billingService;
    this.invoiceRepo = invoiceRepo;
    this.notificationService = notificationService;
  }

  async processCheckout({
    cartItems,
    pricingType = 'regular',
    paymentMethod = 'cash',
    paymentMeta = {},
    cashierId,
    customerEmail
  }) {
    const { deductedItems, lowStockProducts } =
      await this.inventoryService.validateAndDeductStock(cartItems);

    const billing = await this.billingService.calculateAndCharge(
      deductedItems,
      pricingType,
      paymentMethod,
      paymentMeta
    );

    const invoiceNumber = `INV-${Date.now()}`;
    const invoice = await this.invoiceRepo.create({
      invoiceNumber,
      cashierId,
      customerEmail,
      items: deductedItems.map(({ productId, sku, name, quantity, unitPrice }) => ({
        productId,
        sku,
        name,
        quantity,
        unitPrice
      })),
      strategyName: billing.strategyName,
      subtotal: billing.subtotal,
      discount: billing.discount,
      tax: billing.tax,
      total: billing.total,
      paymentMethod: billing.payment.method,
      transactionId: billing.payment.transactionId
    });

    await this.notificationService.sendReceipt(customerEmail, invoice);
    await this.notificationService.sendLowStockAlert(lowStockProducts);

    return invoice;
  }
}

module.exports = CheckoutFacade;
