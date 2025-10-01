const express = require('express');
const authRoutes = require('./auth');
const chatRoutes = require('./chat');
const router = express.Router();

/**
 * API Routes Index
 * Organizes all API endpoints under /api prefix
 */

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'AI Chat API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Authentication routes
router.use('/auth', authRoutes);

// AI Chat routes
router.use('/ai', chatRoutes);

// 404 handler for API routes
router.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'API endpoint not found',
    path: req.originalUrl,
    method: req.method
  });
});

module.exports = router;
