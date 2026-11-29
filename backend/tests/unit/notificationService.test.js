const NotificationService = require('../../src/services/NotificationService');

describe('NotificationService Unit Tests (Mocked Nodemailer & Repository)', () => {
  let mockNotificationRepo;
  let mockTransporter;
  let notificationService;

  beforeEach(() => {
    mockNotificationRepo = {
      create: jest.fn(),
      findAll: jest.fn()
    };
    mockTransporter = {
      sendMail: jest.fn().mockResolvedValue({ messageId: 'mock-msg-1' })
    };

    notificationService = new NotificationService({
      notificationRepo: mockNotificationRepo,
      mailTransporter: mockTransporter,
      senderEmail: 'noreply@stockledger.local'
    });
  });

  test('sendReceipt() saves RECEIPT notification and dispatches email via mocked Nodemailer', async () => {
    mockNotificationRepo.create.mockResolvedValue({
      _id: 'notif-1',
      type: 'RECEIPT',
      message: 'Invoice INV-101 paid (1050 BDT)'
    });

    const result = await notificationService.sendReceipt('buyer@example.com', {
      invoiceNumber: 'INV-101',
      total: 1050
    });

    expect(mockNotificationRepo.create).toHaveBeenCalledWith({
      type: 'RECEIPT',
      recipient: 'buyer@example.com',
      message: 'Invoice INV-101 paid (1050 BDT)'
    });
    expect(mockTransporter.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        from: 'noreply@stockledger.local',
        to: 'buyer@example.com',
        subject: 'StockLedger Receipt: INV-101'
      })
    );
    expect(result.type).toBe('RECEIPT');
  });

  test('sendLowStockAlert() persists LOW_STOCK alert for each low-stock product', async () => {
    mockNotificationRepo.create.mockResolvedValue({ _id: 'notif-2', type: 'LOW_STOCK' });

    const alerts = await notificationService.sendLowStockAlert([
      { sku: 'SKU-102', name: 'Thermal Paper', stock: 6, reorderLevel: 10 }
    ]);

    expect(mockNotificationRepo.create).toHaveBeenCalledWith({
      type: 'LOW_STOCK',
      recipient: 'manager@stockledger.local',
      message: 'Low stock alert: Thermal Paper (SKU-102) has 6 left (reorder level: 10)'
    });
    expect(mockTransporter.sendMail).toHaveBeenCalledTimes(1);
    expect(alerts).toHaveLength(1);
  });

  test('sendLowStockAlert() returns empty array when no products are low on stock', async () => {
    const alerts = await notificationService.sendLowStockAlert([]);
    expect(alerts).toEqual([]);
    expect(mockNotificationRepo.create).not.toHaveBeenCalled();
    expect(mockTransporter.sendMail).not.toHaveBeenCalled();
  });
});
