const Invoice = require('../models/Invoice');

class InvoiceRepository {
  async create(invoiceData) {
    return Invoice.create(invoiceData);
  }

  async findAll() {
    return Invoice.find().sort({ createdAt: -1 });
  }
}

module.exports = InvoiceRepository;
