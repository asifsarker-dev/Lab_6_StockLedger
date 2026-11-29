const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserRepository = require('../repositories/UserRepository');
const AuthService = require('../services/AuthService');
const { createAuthMiddleware } = require('../middleware/authMiddleware');

function createAuthRouter(customAuthService) {
  const router = express.Router();
  const authService =
    customAuthService ||
    new AuthService({
      userRepo: new UserRepository(),
      bcrypt,
      jwt,
      jwtSecret: process.env.JWT_SECRET || 'dev-secret'
    });
  const protect = createAuthMiddleware(jwt, process.env.JWT_SECRET || 'dev-secret');

  /**
   * @openapi
   * /api/auth/register:
   *   post:
   *     summary: Register a new staff account
   *     tags: [Auth]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/RegisterRequest'
   *     responses:
   *       201:
   *         description: User registered successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/AuthResponse'
   *       400:
   *         description: Validation error
   *       409:
   *         description: Email already registered
   */
  router.post('/register', async (req, res) => {
    try {
      const result = await authService.register(req.body);
      return res.status(201).json(result);
    } catch (err) {
      return res.status(err.statusCode || 500).json({ message: err.message });
    }
  });

  /**
   * @openapi
   * /api/auth/login:
   *   post:
   *     summary: Log in and receive a JWT token
   *     tags: [Auth]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/LoginRequest'
   *     responses:
   *       200:
   *         description: Login successful
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/AuthResponse'
   *       401:
   *         description: Invalid email or password
   */
  router.post('/login', async (req, res) => {
    try {
      const result = await authService.login(req.body);
      return res.status(200).json(result);
    } catch (err) {
      return res.status(err.statusCode || 500).json({ message: err.message });
    }
  });

  /**
   * @openapi
   * /api/auth/me:
   *   get:
   *     summary: Get current authenticated user profile
   *     tags: [Auth]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Authenticated user payload
   *       401:
   *         description: Missing or invalid token
   */
  router.get('/me', protect, (req, res) => {
    return res.status(200).json({ user: req.user });
  });

  return router;
}

module.exports = createAuthRouter;
