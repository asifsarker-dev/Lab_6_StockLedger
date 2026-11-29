const nodemailer = require('nodemailer');

class NotificationService {
  constructor({
    notificationRepo,
    mailTransporter,
    senderEmail = 'noreply@stockledger.local',
    managerEmail = 'manager@stockledger.local'
  }) {
    this.notificationRepo = notificationRepo;
    this.mailTransporter =
      mailTransporter ||
      nodemailer.createTransport({
        jsonTransport: true
      });
    this.senderEmail = senderEmail;
    this.managerEmail = managerEmail;
  }

  async sendReceipt(recipientEmail, invoice) {
    const targetEmail = recipientEmail || this.managerEmail;
    const message = `Invoice ${invoice.invoiceNumber} paid (${invoice.total} BDT)`;

    const saved = await this.notificationRepo.create({
      type: 'RECEIPT',
      recipient: targetEmail,
      message
    });

    await this.mailTransporter.sendMail({
      from: this.senderEmail,
      to: targetEmail,
      subject: `StockLedger Receipt: ${invoice.invoiceNumber}`,
      text: message
    });

    return saved;
  }

  async sendLowStockAlert(lowStockProducts) {
    if (!Array.isArray(lowStockProducts) || lowStockProducts.length === 0) {
      return [];
    }

    const alerts = [];
    for (const product of lowStockProducts) {
      const message = `Low stock alert: ${product.name} (${product.sku}) has ${product.stock} left (reorder level: ${product.reorderLevel})`;
      const saved = await this.notificationRepo.create({
        type: 'LOW_STOCK',
        recipient: this.managerEmail,
        message
      });

      await this.mailTransporter.sendMail({
        from: this.senderEmail,
        to: this.managerEmail,
        subject: `Low Stock Warning: ${product.sku}`,
        text: message
      });

      alerts.push(saved);
    }

    return alerts;
  }

  async listNotifications() {
    return this.notificationRepo.findAll();
  }
}

module.exports = NotificationService;
