class SupplierService {
  constructor({ supplierRepo }) {
    this.supplierRepo = supplierRepo;
  }

  async createSupplier({ name, contactEmail, phone, suppliedCategories = [] }) {
    if (!name || !contactEmail || !phone) {
      const err = new Error('Supplier name, email, and phone are required');
      err.statusCode = 400;
      throw err;
    }
    return this.supplierRepo.create({
      name: name.trim(),
      contactEmail: contactEmail.trim(),
      phone: phone.trim(),
      suppliedCategories
    });
  }

  async listSuppliers() {
    return this.supplierRepo.findAll();
  }
}

module.exports = SupplierService;
