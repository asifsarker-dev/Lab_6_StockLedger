const express = require('express');
const jwt = require('jsonwebtoken');
const ProductRepository = require('../../repositories/ProductRepository');
const InvoiceRepository = require('../../repositories/InvoiceRepository');
const NotificationRepository = require('../../repositories/NotificationRepository');
const InventoryService = require('../../services/InventoryService');
const BillingService = require('../../services/BillingService');
const NotificationService = require('../../services/NotificationService');
const CheckoutFacade = require('../facades/CheckoutFacade');
const { createAuthMiddleware } = require('../../middleware/authMiddleware');

function createCheckoutRouter(customFacade) {
  const router = express.Router();
  const productRepo = new ProductRepository();
  const checkoutFacade =
    customFacade ||
    new CheckoutFacade({
      inventoryService: new InventoryService({ productRepo }),
      billingService: new BillingService(),
      invoiceRepo: new InvoiceRepository(),
      notificationService: new NotificationService({
        notificationRepo: new NotificationRepository()
      })
    });
  const protect = createAuthMiddleware(jwt, process.env.JWT_SECRET || 'dev-secret');

  /**
   * @openapi
   * /api/checkout:
   *   post:
   *     summary: Execute full POS checkout via CheckoutFacade (stock, billing, invoice, alerts)
   *     tags: [Checkout]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [cartItems]
   *             properties:
   *               pricingType:
   *                 type: string
   *                 enum: [regular, wholesale, promo, exempt]
   *               paymentMethod:
   *                 type: string
   *                 enum: [card, bkash, cash]
   *               customerEmail:
   *                 type: string
   *               cartItems:
   *                 type: array
   *                 items:
   *                   type: object
   *                   properties:
   *                     productId:
   *                       type: string
   *                     quantity:
   *                       type: number
   *     responses:
   *       201:
   *         description: Checkout completed and invoice created
   *       400:
   *         description: Validation or insufficient stock error
   *       402:
   *         description: Payment failed
   */
  router.post('/', protect, async (req, res) => {
    try {
      const invoice = await checkoutFacade.processCheckout({
        ...req.body,
        cashierId: req.user.id
      });
      return res.status(201).json(invoice);
    } catch (err) {
      return res.status(err.statusCode || 500).json({ message: err.message });
    }
  });

  return router;
}

module.exports = createCheckoutRouter;
