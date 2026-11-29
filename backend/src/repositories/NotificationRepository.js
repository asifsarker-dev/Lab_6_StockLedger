const Notification = require('../models/Notification');

class NotificationRepository {
  async create(data) {
    return Notification.create(data);
  }

  async findAll() {
    return Notification.find().sort({ createdAt: -1 });
  }
}

module.exports = NotificationRepository;
