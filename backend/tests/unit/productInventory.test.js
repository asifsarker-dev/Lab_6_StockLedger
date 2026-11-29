const ProductService = require('../../src/services/ProductService');
const InventoryService = require('../../src/services/InventoryService');

describe('ProductService & InventoryService Unit Tests (Mocked Repository)', () => {
  let mockProductRepo;
  let productService;
  let inventoryService;

  beforeEach(() => {
    mockProductRepo = {
      findBySku: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      updateById: jest.fn(),
      deleteById: jest.fn()
    };

    productService = new ProductService({ productRepo: mockProductRepo });
    inventoryService = new InventoryService({ productRepo: mockProductRepo });
  });

  describe('ProductService.createProduct()', () => {
    test('creates product with valid SKU, zero or positive price, and stock', async () => {
      mockProductRepo.findBySku.mockResolvedValue(null);
      mockProductRepo.create.mockResolvedValue({
        _id: 'prod-1',
        sku: 'SKU-101',
        name: 'Barcode Scanner',
        category: 'Hardware',
        unitPrice: 3200,
        stock: 20,
        reorderLevel: 5
      });

      const created = await productService.createProduct({
        sku: 'SKU-101',
        name: 'Barcode Scanner',
        category: 'Hardware',
        unitPrice: 3200,
        stock: 20,
        reorderLevel: 5
      });

      expect(mockProductRepo.findBySku).toHaveBeenCalledWith('SKU-101');
      expect(created.sku).toBe('SKU-101');
    });

    test('throws 409 when SKU already exists', async () => {
      mockProductRepo.findBySku.mockResolvedValue({ _id: 'existing' });

      await expect(
        productService.createProduct({
          sku: 'SKU-101',
          name: 'Duplicate',
          category: 'Hardware',
          unitPrice: 100,
          stock: 5
        })
      ).rejects.toMatchObject({ statusCode: 409 });
    });

    test('rejects negative unitPrice or negative stock (BVA)', async () => {
      await expect(
        productService.createProduct({
          sku: 'SKU-NEG',
          name: 'Invalid Price',
          category: 'Hardware',
          unitPrice: -0.01,
          stock: 10
        })
      ).rejects.toMatchObject({ statusCode: 400 });

      await expect(
        productService.createProduct({
          sku: 'SKU-NEG2',
          name: 'Invalid Stock',
          category: 'Hardware',
          unitPrice: 0,
          stock: -1
        })
      ).rejects.toMatchObject({ statusCode: 400 });
    });
  });

  describe('InventoryService', () => {
    test('restock() adds positive quantity to product stock', async () => {
      mockProductRepo.findById.mockResolvedValue({
        _id: 'prod-1',
        sku: 'SKU-101',
        stock: 5,
        reorderLevel: 10
      });
      mockProductRepo.updateById.mockResolvedValue({
        _id: 'prod-1',
        sku: 'SKU-101',
        stock: 15,
        reorderLevel: 10
      });

      const updated = await inventoryService.restock('prod-1', 10);
      expect(mockProductRepo.updateById).toHaveBeenCalledWith('prod-1', { stock: 15 });
      expect(updated.stock).toBe(15);
    });

    test('restock() rejects zero or negative quantity (BVA)', async () => {
      await expect(inventoryService.restock('prod-1', 0)).rejects.toMatchObject({ statusCode: 400 });
      await expect(inventoryService.restock('prod-1', -3)).rejects.toMatchObject({ statusCode: 400 });
    });

    test('validateAndDeductStock() throws 400 when requested quantity exceeds stock', async () => {
      mockProductRepo.findById.mockResolvedValue({
        _id: 'prod-1',
        name: 'Thermal Paper',
        stock: 4,
        unitPrice: 120,
        reorderLevel: 10
      });

      await expect(
        inventoryService.validateAndDeductStock([{ productId: 'prod-1', quantity: 5 }])
      ).rejects.toMatchObject({
        statusCode: 400,
        message: 'Insufficient stock for Thermal Paper'
      });

      expect(mockProductRepo.updateById).not.toHaveBeenCalled();
    });

    test('validateAndDeductStock() deducts stock and flags low-stock items', async () => {
      mockProductRepo.findById.mockResolvedValue({
        _id: 'prod-2',
        sku: 'SKU-102',
        name: 'Thermal Paper',
        stock: 12,
        unitPrice: 120,
        reorderLevel: 10
      });
      mockProductRepo.updateById.mockResolvedValue({
        _id: 'prod-2',
        sku: 'SKU-102',
        name: 'Thermal Paper',
        stock: 9,
        unitPrice: 120,
        reorderLevel: 10
      });

      const result = await inventoryService.validateAndDeductStock([
        { productId: 'prod-2', quantity: 3 }
      ]);

      expect(mockProductRepo.updateById).toHaveBeenCalledWith('prod-2', { stock: 9 });
      expect(result.deductedItems[0]).toMatchObject({
        productId: 'prod-2',
        quantity: 3,
        unitPrice: 120,
        remainingStock: 9
      });
      expect(result.lowStockProducts).toHaveLength(1);
    });
  });
});
