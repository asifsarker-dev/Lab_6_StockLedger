const request = require('supertest');
const jwt = require('jsonwebtoken');
const createApp = require('../../src/app');

describe('Billing API Routes Integration Tests', () => {
  let app;
  let cashierToken;
  let mockInvoiceRepo;

  beforeEach(() => {
    mockInvoiceRepo = {
      findAll: jest.fn().mockResolvedValue([{ invoiceNumber: 'INV-1001', total: 1050 }])
    };
    app = createApp({ invoiceRepo: mockInvoiceRepo });
    cashierToken = jwt.sign({ id: 'c1', role: 'Cashier' }, 'dev-secret');
  });

  test('POST /api/billing/preview returns Strategy breakdown for authenticated user', async () => {
    const res = await request(app)
      .post('/api/billing/preview')
      .set('Authorization', `Bearer ${cashierToken}`)
      .send({
        pricingType: 'wholesale',
        items: [{ unitPrice: 100, quantity: 10 }]
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.strategyName).toBe('WholesaleBulkStrategy');
    expect(res.body.discount).toBe(100);
    expect(res.body.total).toBe(945);
  });

  test('GET /api/billing/invoices returns saved invoices', async () => {
    const res = await request(app)
      .get('/api/billing/invoices')
      .set('Authorization', `Bearer ${cashierToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].invoiceNumber).toBe('INV-1001');
  });
});
