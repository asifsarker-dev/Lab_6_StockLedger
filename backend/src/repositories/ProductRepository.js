const Product = require('../models/Product');

class ProductRepository {
  async findBySku(sku) {
    return Product.findOne({ sku: sku.toUpperCase().trim() });
  }

  async findById(id) {
    return Product.findById(id);
  }

  async findAll(filter = {}) {
    return Product.find(filter).sort({ createdAt: -1 });
  }

  async create(data) {
    return Product.create(data);
  }

  async updateById(id, updates) {
    return Product.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
  }

  async deleteById(id) {
    return Product.findByIdAndDelete(id);
  }
}

module.exports = ProductRepository;
