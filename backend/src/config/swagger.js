const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'StockLedger API',
      version: '1.0.0',
      description:
        'Interactive OpenAPI 3.0 documentation for the StockLedger Inventory & Billing System (CSE 3206 Lab 6).'
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Local Development Server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        RegisterRequest: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: { type: 'string', example: 'Asif Sarker' },
            email: { type: 'string', format: 'email', example: 'asif@stockledger.local' },
            password: { type: 'string', minLength: 6, example: 'secret123' },
            role: {
              type: 'string',
              enum: ['Admin', 'Manager', 'Cashier'],
              default: 'Cashier'
            }
          }
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'asif@stockledger.local' },
            password: { type: 'string', example: 'secret123' }
          }
        },
        AuthResponse: {
          type: 'object',
          properties: {
            token: { type: 'string' },
            user: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
                email: { type: 'string' },
                role: { type: 'string' }
              }
            }
          }
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            message: { type: 'string' }
          }
        },
        ProductRequest: {
          type: 'object',
          required: ['sku', 'name', 'category', 'unitPrice'],
          properties: {
            sku: { type: 'string', example: 'SKU-101' },
            name: { type: 'string', example: 'Wireless Barcode Scanner' },
            category: { type: 'string', example: 'Hardware' },
            unitPrice: { type: 'number', example: 3200 },
            stock: { type: 'number', example: 20 },
            reorderLevel: { type: 'number', example: 5 }
          }
        }
      }
    }
  },
  apis: ['./src/routes/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
