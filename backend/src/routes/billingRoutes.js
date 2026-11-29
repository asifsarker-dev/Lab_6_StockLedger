const express = require('express');
const jwt = require('jsonwebtoken');
const BillingService = require('../services/BillingService');
const InvoiceRepository = require('../repositories/InvoiceRepository');
const { createAuthMiddleware } = require('../middleware/authMiddleware');

function createBillingRouter(customDeps = {}) {
  const router = express.Router();
  const billingService = customDeps.billingService || new BillingService();
  const invoiceRepo = customDeps.invoiceRepo || new InvoiceRepository();
  const protect = createAuthMiddleware(jwt, process.env.JWT_SECRET || 'dev-secret');

  /**
   * @openapi
   * /api/billing/preview:
   *   post:
   *     summary: Preview invoice pricing breakdown using selected Strategy
   *     tags: [Billing]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [items]
   *             properties:
   *               pricingType:
   *                 type: string
   *                 enum: [regular, wholesale, promo, exempt]
   *               items:
   *                 type: array
   *                 items:
   *                   type: object
   *                   properties:
   *                     unitPrice:
   *                       type: number
   *                     quantity:
   *                       type: number
   *     responses:
   *       200:
   *         description: Pricing breakdown calculated
   */
  router.post('/preview', protect, (req, res) => {
    try {
      const breakdown = billingService.previewPricing(req.body.items, req.body.pricingType);
      return res.status(200).json(breakdown);
    } catch (err) {
      return res.status(err.statusCode || 500).json({ message: err.message });
    }
  });

  /**
   * @openapi
   * /api/billing/invoices:
   *   get:
   *     summary: List all saved billing invoices
   *     tags: [Billing]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: List of invoices
   */
  router.get('/invoices', protect, async (_req, res) => {
    try {
      const invoices = await invoiceRepo.findAll();
      return res.status(200).json(invoices);
    } catch (err) {
      return res.status(err.statusCode || 500).json({ message: err.message });
    }
  });

  return router;
}

module.exports = createBillingRouter;
