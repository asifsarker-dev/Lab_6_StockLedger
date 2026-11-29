const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const createAuthRouter = require('./routes/authRoutes');
const createProductRouter = require('./routes/productRoutes');
const createBillingRouter = require('./routes/billingRoutes');
const createNotificationRouter = require('./routes/notificationRoutes');
const createCheckoutRouter = require('./routes/checkoutRoutes');
const createSupplierRouter = require('./routes/supplierRoutes');

function createApp(deps = {}) {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok', service: 'StockLedger API' });
  });

  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.use('/api/auth', createAuthRouter(deps.authService));
  app.use(
    '/api/products',
    createProductRouter({
      productService: deps.productService,
      inventoryService: deps.inventoryService
    })
  );
  app.use(
    '/api/billing',
    createBillingRouter({
      billingService: deps.billingService,
      invoiceRepo: deps.invoiceRepo
    })
  );
  app.use('/api/notifications', createNotificationRouter(deps.notificationService));
  app.use('/api/checkout', createCheckoutRouter(deps.checkoutFacade));
  app.use('/api/suppliers', createSupplierRouter(deps.supplierService));

  return app;
}

module.exports = createApp;
