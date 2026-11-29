const express = require('express');
const jwt = require('jsonwebtoken');
const ProductRepository = require('../repositories/ProductRepository');
const ProductService = require('../services/ProductService');
const InventoryService = require('../services/InventoryService');
const { createAuthMiddleware, authorizeRoles } = require('../middleware/authMiddleware');

function createProductRouter(customServices = {}) {
  const router = express.Router();
  const productRepo = new ProductRepository();
  const productService = customServices.productService || new ProductService({ productRepo });
  const inventoryService = customServices.inventoryService || new InventoryService({ productRepo });
  const protect = createAuthMiddleware(jwt, process.env.JWT_SECRET || 'dev-secret');

  /**
   * @openapi
   * /api/products:
   *   get:
   *     summary: List or search inventory products
   *     tags: [Products]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: search
   *         schema:
   *           type: string
   *       - in: query
   *         name: category
   *         schema:
   *           type: string
   *       - in: query
   *         name: lowStock
   *         schema:
   *           type: boolean
   *     responses:
   *       200:
   *         description: List of products
   */
  router.get('/', protect, async (req, res) => {
    try {
      const products = await productService.listProducts(req.query);
      return res.status(200).json(products);
    } catch (err) {
      return res.status(err.statusCode || 500).json({ message: err.message });
    }
  });

  /**
   * @openapi
   * /api/products:
   *   post:
   *     summary: Create a new product SKU
   *     tags: [Products]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/ProductRequest'
   *     responses:
   *       201:
   *         description: Product created
   *       400:
   *         description: Validation error
   *       409:
   *         description: Duplicate SKU
   */
  router.post('/', protect, authorizeRoles('Admin', 'Manager'), async (req, res) => {
    try {
      const product = await productService.createProduct(req.body);
      return res.status(201).json(product);
    } catch (err) {
      return res.status(err.statusCode || 500).json({ message: err.message });
    }
  });

  /**
   * @openapi
   * /api/products/{id}:
   *   put:
   *     summary: Update product details
   *     tags: [Products]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Product updated
   *       404:
   *         description: Product not found
   */
  router.put('/:id', protect, authorizeRoles('Admin', 'Manager'), async (req, res) => {
    try {
      const updated = await productService.updateProduct(req.params.id, req.body);
      return res.status(200).json(updated);
    } catch (err) {
      return res.status(err.statusCode || 500).json({ message: err.message });
    }
  });

  /**
   * @openapi
   * /api/products/{id}/restock:
   *   post:
   *     summary: Add incoming stock quantity to a product
   *     tags: [Inventory]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [quantity]
   *             properties:
   *               quantity:
   *                 type: number
   *                 example: 25
   *     responses:
   *       200:
   *         description: Stock updated
   */
  router.post('/:id/restock', protect, authorizeRoles('Admin', 'Manager'), async (req, res) => {
    try {
      const updated = await inventoryService.restock(req.params.id, req.body.quantity);
      return res.status(200).json(updated);
    } catch (err) {
      return res.status(err.statusCode || 500).json({ message: err.message });
    }
  });

  /**
   * @openapi
   * /api/products/{id}:
   *   delete:
   *     summary: Delete a product SKU
   *     tags: [Products]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *     responses:
   *       200:
   *         description: Product deleted
   */
  router.delete('/:id', protect, authorizeRoles('Admin'), async (req, res) => {
    try {
      await productService.deleteProduct(req.params.id);
      return res.status(200).json({ message: 'Product deleted' });
    } catch (err) {
      return res.status(err.statusCode || 500).json({ message: err.message });
    }
  });

  return router;
}

module.exports = createProductRouter;
