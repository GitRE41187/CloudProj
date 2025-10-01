const express = require('express');
const jwt = require('jsonwebtoken');
const { db } = require('../db');
const { authMiddleware, validateInput } = require('../middleware');
const router = express.Router();

/**
 * POST /api/auth/login
 * User login endpoint - creates or retrieves user and returns JWT
 */
router.post('/login', validateInput(['email']), async (req, res) => {
  try {
    console.log('📥 Login request body:', req.body); // Debug log
    const { email, name } = req.body;

    console.log('🔐 Login attempt for email:', email);

    // Create or get user
    let userId;
    try {
      userId = await db.createUser(email, name);
      console.log('✅ User created/retrieved:', userId);
    } catch (error) {
      console.error('❌ Database error:', error.message);
      return res.status(500).json({
        success: false,
        error: 'Failed to create/retrieve user'
      });
    }

    // Create JWT token
    const tokenPayload = {
      userId: userId,
      email: email,
      iat: Math.floor(Date.now() / 1000)
    };

    const token = jwt.sign(
      tokenPayload, 
      process.env.JWT_SECRET, 
      { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    );

    console.log('✅ JWT token generated for user:', email);

    res.json({
      success: true,
      token: token,
      user: {
        id: userId,
        email: email,
        name: name
      },
      expiresIn: process.env.JWT_EXPIRES_IN || '1h'
    });

  } catch (error) {
    console.error('❌ Login error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Login failed'
    });
  }
});

/**
 * POST /api/auth/verify
 * Verify JWT token and return user info
 */
router.post('/verify', authMiddleware, async (req, res) => {
  try {
    const { userId, email } = req.user;
    
    // Get user from database
    const user = await db.getUserByEmail(email);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        created_at: user.created_at
      }
    });

  } catch (error) {
    console.error('❌ Token verification error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Token verification failed'
    });
  }
});

/**
 * POST /api/auth/refresh
 * Refresh JWT token
 */
router.post('/refresh', authMiddleware, async (req, res) => {
  try {
    const { userId, email } = req.user;
    
    // Create new JWT token
    const tokenPayload = {
      userId: userId,
      email: email,
      iat: Math.floor(Date.now() / 1000)
    };

    const newToken = jwt.sign(
      tokenPayload, 
      process.env.JWT_SECRET, 
      { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    );

    console.log('✅ Token refreshed for user:', email);

    res.json({
      success: true,
      token: newToken,
      expiresIn: process.env.JWT_EXPIRES_IN || '1h'
    });

  } catch (error) {
    console.error('❌ Token refresh error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Token refresh failed'
    });
  }
});

/**
 * GET /api/auth/profile
 * Get user profile information
 */
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const { userId, email } = req.user;
    
    // Get user from database
    const user = await db.getUserByEmail(email);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Get user's conversation count
    const conversations = await db.getConversationsByUser(userId);
    const recentMessages = await db.getRecentMessages(userId, 10);

    res.json({
      success: true,
      profile: {
        id: user.id,
        email: user.email,
        name: user.name,
        created_at: user.created_at,
        stats: {
          total_conversations: conversations.length,
          recent_messages: recentMessages.length
        }
      }
    });

  } catch (error) {
    console.error('❌ Profile fetch error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch profile'
    });
  }
});

module.exports = router;
