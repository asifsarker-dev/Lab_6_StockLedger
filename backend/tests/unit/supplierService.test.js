const SupplierService = require('../../src/services/SupplierService');

describe('SupplierService Unit Tests (Mocked Repository)', () => {
  test('creates and lists suppliers cleanly', async () => {
    const mockRepo = {
      create: jest.fn().mockResolvedValue({ _id: 's1', name: 'TechSupply BD' }),
      findAll: jest.fn().mockResolvedValue([{ _id: 's1', name: 'TechSupply BD' }])
    };
    const service = new SupplierService({ supplierRepo: mockRepo });

    const created = await service.createSupplier({
      name: 'TechSupply BD',
      contactEmail: 'sales@techsupply.bd',
      phone: '01800000000',
      suppliedCategories: ['Hardware']
    });
    expect(created.name).toBe('TechSupply BD');

    const list = await service.listSuppliers();
    expect(list).toHaveLength(1);
  });

  test('rejects supplier with missing required fields', async () => {
    const service = new SupplierService({ supplierRepo: {} });
    await expect(service.createSupplier({ name: 'Incomplete' })).rejects.toMatchObject({
      statusCode: 400
    });
  });
});
