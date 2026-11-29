class ProductError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

class ProductService {
  constructor({ productRepo }) {
    this.productRepo = productRepo;
  }

  async createProduct({ sku, name, category, unitPrice, stock = 0, reorderLevel = 10 }) {
    if (!sku || !name || !category) {
      throw new ProductError('SKU, name, and category are required', 400);
    }
    if (typeof unitPrice !== 'number' || unitPrice < 0) {
      throw new ProductError('Unit price must be zero or greater', 400);
    }
    if (typeof stock !== 'number' || stock < 0 || typeof reorderLevel !== 'number' || reorderLevel < 0) {
      throw new ProductError('Stock and reorder level cannot be negative', 400);
    }

    const normalizedSku = sku.toUpperCase().trim();
    const existing = await this.productRepo.findBySku(normalizedSku);
    if (existing) {
      throw new ProductError('Product SKU already exists', 409);
    }

    return this.productRepo.create({
      sku: normalizedSku,
      name: name.trim(),
      category: category.trim(),
      unitPrice,
      stock,
      reorderLevel
    });
  }

  async listProducts({ search, category, lowStock } = {}) {
    const query = {};
    if (category) {
      query.category = category;
    }
    if (search) {
      const regex = new RegExp(search, 'i');
      query.$or = [{ name: regex }, { sku: regex }];
    }

    const products = await this.productRepo.findAll(query);
    if (lowStock === 'true' || lowStock === true) {
      return products.filter((p) => p.stock <= p.reorderLevel);
    }
    return products;
  }

  async updateProduct(id, updates) {
    if (updates.unitPrice !== undefined && updates.unitPrice < 0) {
      throw new ProductError('Unit price must be zero or greater', 400);
    }
    if (updates.stock !== undefined && updates.stock < 0) {
      throw new ProductError('Stock cannot be negative', 400);
    }
    const updated = await this.productRepo.updateById(id, updates);
    if (!updated) {
      throw new ProductError('Product not found', 404);
    }
    return updated;
  }

  async deleteProduct(id) {
    const deleted = await this.productRepo.deleteById(id);
    if (!deleted) {
      throw new ProductError('Product not found', 404);
    }
    return deleted;
  }
}

module.exports = ProductService;
