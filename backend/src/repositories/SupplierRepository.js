const Supplier = require('../models/Supplier');

class SupplierRepository {
  async create(data) {
    return Supplier.create(data);
  }

  async findAll() {
    return Supplier.find().sort({ createdAt: -1 });
  }
}

module.exports = SupplierRepository;
