class InventoryError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

class InventoryService {
  constructor({ productRepo }) {
    this.productRepo = productRepo;
  }

  async restock(productId, quantity) {
    if (typeof quantity !== 'number' || quantity <= 0) {
      throw new InventoryError('Restock quantity must be greater than zero', 400);
    }

    const product = await this.productRepo.findById(productId);
    if (!product) {
      throw new InventoryError('Product not found', 404);
    }

    const newStock = product.stock + quantity;
    return this.productRepo.updateById(productId, { stock: newStock });
  }

  async validateAndDeductStock(cartItems) {
    if (!Array.isArray(cartItems) || cartItems.length === 0) {
      throw new InventoryError('Cart items cannot be empty', 400);
    }

    const resolvedItems = [];
    for (const item of cartItems) {
      if (!item.productId || typeof item.quantity !== 'number' || item.quantity <= 0) {
        throw new InventoryError('Each item must have a valid productId and positive quantity', 400);
      }

      const product = await this.productRepo.findById(item.productId);
      if (!product) {
        throw new InventoryError(`Product not found: ${item.productId}`, 404);
      }

      if (item.quantity > product.stock) {
        throw new InventoryError(`Insufficient stock for ${product.name}`, 400);
      }

      resolvedItems.push({ product, quantity: item.quantity });
    }

    const deductedItems = [];
    const lowStockProducts = [];

    for (const { product, quantity } of resolvedItems) {
      const remainingStock = product.stock - quantity;
      const updated = await this.productRepo.updateById(product._id, { stock: remainingStock });

      deductedItems.push({
        productId: product._id,
        sku: product.sku,
        name: product.name,
        quantity,
        unitPrice: product.unitPrice,
        remainingStock
      });

      if (remainingStock <= product.reorderLevel) {
        lowStockProducts.push(updated);
      }
    }

    return { deductedItems, lowStockProducts };
  }
}

module.exports = InventoryService;
