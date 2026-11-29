const CheckoutFacade = require('../../src/patterns/facades/CheckoutFacade');

describe('CheckoutFacade Basis-Path Unit Tests (Mocked Subsystems)', () => {
  let mockInventoryService;
  let mockBillingService;
  let mockInvoiceRepo;
  let mockNotificationService;
  let checkoutFacade;

  beforeEach(() => {
    mockInventoryService = {
      validateAndDeductStock: jest.fn()
    };
    mockBillingService = {
      calculateAndCharge: jest.fn()
    };
    mockInvoiceRepo = {
      create: jest.fn()
    };
    mockNotificationService = {
      sendReceipt: jest.fn().mockResolvedValue({}),
      sendLowStockAlert: jest.fn().mockResolvedValue([])
    };

    checkoutFacade = new CheckoutFacade({
      inventoryService: mockInventoryService,
      billingService: mockBillingService,
      invoiceRepo: mockInvoiceRepo,
      notificationService: mockNotificationService
    });
  });

  test('Basis Path 1: aborts checkout when stock validation fails without charging or saving', async () => {
    const stockErr = new Error('Insufficient stock for Barcode Scanner');
    stockErr.statusCode = 400;
    mockInventoryService.validateAndDeductStock.mockRejectedValue(stockErr);

    await expect(
      checkoutFacade.processCheckout({
        cartItems: [{ productId: 'p1', quantity: 50 }],
        pricingType: 'regular',
        paymentMethod: 'card',
        cashierId: 'cashier-1'
      })
    ).rejects.toMatchObject({ statusCode: 400 });

    expect(mockBillingService.calculateAndCharge).not.toHaveBeenCalled();
    expect(mockInvoiceRepo.create).not.toHaveBeenCalled();
    expect(mockNotificationService.sendReceipt).not.toHaveBeenCalled();
  });

  test('Basis Path 2: aborts saving invoice when payment fails', async () => {
    mockInventoryService.validateAndDeductStock.mockResolvedValue({
      deductedItems: [{ productId: 'p1', sku: 'SKU-1', name: 'Scanner', quantity: 1, unitPrice: 1000 }],
      lowStockProducts: []
    });
    const payErr = new Error('Payment failed: Card declined');
    payErr.statusCode = 402;
    mockBillingService.calculateAndCharge.mockRejectedValue(payErr);

    await expect(
      checkoutFacade.processCheckout({
        cartItems: [{ productId: 'p1', quantity: 1 }],
        pricingType: 'regular',
        paymentMethod: 'card',
        cashierId: 'cashier-1'
      })
    ).rejects.toMatchObject({ statusCode: 402 });

    expect(mockInvoiceRepo.create).not.toHaveBeenCalled();
    expect(mockNotificationService.sendReceipt).not.toHaveBeenCalled();
  });

  test('Basis Path 3: happy path deducts stock, charges, saves invoice, and dispatches alerts', async () => {
    const lowStockProd = { sku: 'SKU-1', name: 'Scanner', stock: 2, reorderLevel: 5 };
    mockInventoryService.validateAndDeductStock.mockResolvedValue({
      deductedItems: [
        { productId: 'p1', sku: 'SKU-1', name: 'Scanner', quantity: 2, unitPrice: 1000 }
      ],
      lowStockProducts: [lowStockProd]
    });
    mockBillingService.calculateAndCharge.mockResolvedValue({
      strategyName: 'RegularPricingStrategy',
      subtotal: 2000,
      discount: 0,
      tax: 100,
      total: 2100,
      payment: { status: 'PAID', method: 'bkash', transactionId: 'BKASH-99' }
    });
    mockInvoiceRepo.create.mockResolvedValue({
      _id: 'inv-1',
      invoiceNumber: 'INV-2026-001',
      total: 2100
    });

    const invoice = await checkoutFacade.processCheckout({
      cartItems: [{ productId: 'p1', quantity: 2 }],
      pricingType: 'regular',
      paymentMethod: 'bkash',
      paymentMeta: { phone: '01700000000' },
      cashierId: 'cashier-1',
      customerEmail: 'buyer@example.com'
    });

    expect(mockInvoiceRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        cashierId: 'cashier-1',
        total: 2100,
        paymentMethod: 'bkash',
        transactionId: 'BKASH-99'
      })
    );
    expect(mockNotificationService.sendReceipt).toHaveBeenCalledWith('buyer@example.com', invoice);
    expect(mockNotificationService.sendLowStockAlert).toHaveBeenCalledWith([lowStockProd]);
    expect(invoice._id).toBe('inv-1');
  });
});
