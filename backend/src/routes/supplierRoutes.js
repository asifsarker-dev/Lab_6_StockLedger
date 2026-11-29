const express = require('express');
const jwt = require('jsonwebtoken');
const SupplierRepository = require('../repositories/SupplierRepository');
const SupplierService = require('../services/SupplierService');
const { createAuthMiddleware, authorizeRoles } = require('../middleware/authMiddleware');

function createSupplierRouter(customService) {
  const router = express.Router();
  const supplierService =
    customService || new SupplierService({ supplierRepo: new SupplierRepository() });
  const protect = createAuthMiddleware(jwt, process.env.JWT_SECRET || 'dev-secret');

  /**
   * @openapi
   * /api/suppliers:
   *   get:
   *     summary: List all registered suppliers
   *     tags: [Suppliers]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: List of suppliers
   */
  router.get('/', protect, async (_req, res) => {
    try {
      const suppliers = await supplierService.listSuppliers();
      return res.status(200).json(suppliers);
    } catch (err) {
      return res.status(err.statusCode || 500).json({ message: err.message });
    }
  });

  /**
   * @openapi
   * /api/suppliers:
   *   post:
   *     summary: Add a new supplier
   *     tags: [Suppliers]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       201:
   *         description: Supplier created
   */
  router.post('/', protect, authorizeRoles('Admin', 'Manager'), async (req, res) => {
    try {
      const supplier = await supplierService.createSupplier(req.body);
      return res.status(201).json(supplier);
    } catch (err) {
      return res.status(err.statusCode || 500).json({ message: err.message });
    }
  });

  return router;
}

module.exports = createSupplierRouter;
