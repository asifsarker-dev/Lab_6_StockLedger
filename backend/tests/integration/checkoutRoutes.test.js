const request = require('supertest');
const jwt = require('jsonwebtoken');
const createApp = require('../../src/app');

describe('Checkout API Route Integration Tests', () => {
  test('POST /api/checkout delegates to CheckoutFacade and returns 201', async () => {
    const mockFacade = {
      processCheckout: jest.fn().mockResolvedValue({
        invoiceNumber: 'INV-999',
        total: 2100
      })
    };
    const app = createApp({ checkoutFacade: mockFacade });
    const token = jwt.sign({ id: 'c1', role: 'Cashier' }, 'dev-secret');

    const res = await request(app)
      .post('/api/checkout')
      .set('Authorization', `Bearer ${token}`)
      .send({
        cartItems: [{ productId: 'p1', quantity: 2 }],
        pricingType: 'regular',
        paymentMethod: 'cash'
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.invoiceNumber).toBe('INV-999');
    expect(mockFacade.processCheckout).toHaveBeenCalledWith(
      expect.objectContaining({ cashierId: 'c1' })
    );
  });
});
