const request = require('supertest');
const jwt = require('jsonwebtoken');
const createApp = require('../../src/app');

describe('Product & Inventory API Routes Integration Tests', () => {
  let mockProductService;
  let mockInventoryService;
  let app;
  let managerToken;
  let cashierToken;

  beforeEach(() => {
    mockProductService = {
      listProducts: jest.fn(),
      createProduct: jest.fn(),
      updateProduct: jest.fn(),
      deleteProduct: jest.fn()
    };
    mockInventoryService = {
      restock: jest.fn()
    };
    app = createApp({
      productService: mockProductService,
      inventoryService: mockInventoryService
    });
    managerToken = jwt.sign({ id: 'm1', role: 'Manager' }, 'dev-secret');
    cashierToken = jwt.sign({ id: 'c1', role: 'Cashier' }, 'dev-secret');
  });

  test('GET /api/products returns 200 for authenticated user', async () => {
    mockProductService.listProducts.mockResolvedValue([{ sku: 'SKU-101', name: 'Scanner' }]);

    const res = await request(app)
      .get('/api/products')
      .set('Authorization', `Bearer ${cashierToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  test('POST /api/products blocks Cashier with 403 and allows Manager with 201', async () => {
    const blocked = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${cashierToken}`)
      .send({ sku: 'SKU-1', name: 'Item', category: 'General', unitPrice: 100 });
    expect(blocked.statusCode).toBe(403);

    mockProductService.createProduct.mockResolvedValue({ sku: 'SKU-1', name: 'Item' });
    const allowed = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ sku: 'SKU-1', name: 'Item', category: 'General', unitPrice: 100 });
    expect(allowed.statusCode).toBe(201);
  });

  test('POST /api/products/:id/restock updates stock for Manager', async () => {
    mockInventoryService.restock.mockResolvedValue({ _id: 'p1', stock: 30 });

    const res = await request(app)
      .post('/api/products/p1/restock')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ quantity: 10 });

    expect(res.statusCode).toBe(200);
    expect(res.body.stock).toBe(30);
  });
});
