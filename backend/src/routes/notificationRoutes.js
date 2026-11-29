const express = require('express');
const jwt = require('jsonwebtoken');
const NotificationRepository = require('../repositories/NotificationRepository');
const NotificationService = require('../services/NotificationService');
const { createAuthMiddleware } = require('../middleware/authMiddleware');

function createNotificationRouter(customService) {
  const router = express.Router();
  const notificationService =
    customService ||
    new NotificationService({
      notificationRepo: new NotificationRepository()
    });
  const protect = createAuthMiddleware(jwt, process.env.JWT_SECRET || 'dev-secret');

  /**
   * @openapi
   * /api/notifications:
   *   get:
   *     summary: List all system receipt and low-stock notifications
   *     tags: [Notifications]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: List of notifications
   */
  router.get('/', protect, async (_req, res) => {
    try {
      const notifications = await notificationService.listNotifications();
      return res.status(200).json(notifications);
    } catch (err) {
      return res.status(err.statusCode || 500).json({ message: err.message });
    }
  });

  return router;
}

module.exports = createNotificationRouter;
