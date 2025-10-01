const express = require('express');
const { callFoundry } = require('../foundry');
const { db } = require('../db');
const { authMiddleware, validateInput, createRateLimit } = require('../middleware');
const router = express.Router();

// Apply rate limiting to chat endpoints
const chatRateLimit = createRateLimit(50, 15 * 60 * 1000); // 50 requests per 15 minutes

/**
 * POST /api/ai/chat
 * Send message to AI and get response
 */
router.post('/chat', authMiddleware, chatRateLimit, validateInput(['prompt']), async (req, res) => {
  try {
    const { prompt, conversationId, userId } = req.body;
    const { userId: tokenUserId } = req.user;

    // Use userId from token if not provided in body
    const actualUserId = userId || tokenUserId;

    console.log('💬 Chat request from user:', actualUserId);
    console.log('📝 Prompt:', prompt.substring(0, 100) + '...');

    // Validate prompt length
    if (prompt.length > 4000) {
      return res.status(400).json({
        success: false,
        error: 'Prompt too long. Maximum 4000 characters allowed.'
      });
    }

    // Create new conversation if no conversationId provided
    let actualConversationId = conversationId;
    if (!actualConversationId) {
      actualConversationId = await db.createConversation(actualUserId, prompt.substring(0, 50));
      console.log('🆕 New conversation created:', actualConversationId);
    }

    // Save user message to database
    await db.createMessage(actualConversationId, actualUserId, 'user', prompt);
    console.log('💾 User message saved');

    // Call Azure AI Foundry
    const aiResponse = await callFoundry(prompt, {
      conversationId: actualConversationId,
      userId: actualUserId
    });

    if (!aiResponse.success) {
      console.error('❌ AI response failed:', aiResponse.error);
      
      // Save error message to database
      await db.createMessage(actualConversationId, actualUserId, 'assistant', 
        aiResponse.fallback_response || 'Sorry, I encountered an error processing your request.');
      
      return res.status(500).json({
        success: false,
        error: 'AI service temporarily unavailable',
        conversationId: actualConversationId,
        fallback_response: aiResponse.fallback_response
      });
    }

    // Save AI response to database
    await db.createMessage(actualConversationId, actualUserId, 'assistant', aiResponse.content);
    console.log('💾 AI response saved');

    res.json({
      success: true,
      response: aiResponse.content,
      conversationId: actualConversationId,
      metadata: aiResponse.metadata,
      timestamp: aiResponse.timestamp
    });

  } catch (error) {
    console.error('❌ Chat error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Chat request failed'
    });
  }
});

/**
 * GET /api/ai/history
 * Get chat history for user
 */
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user;
    const { conversationId, limit = 50 } = req.query;

    console.log('📚 Fetching chat history for user:', userId);

    let messages;

    if (conversationId) {
      // Get messages for specific conversation
      messages = await db.getMessagesByConversation(conversationId);
    } else {
      // Get recent messages across all conversations
      messages = await db.getRecentMessages(userId, parseInt(limit));
    }

    // Format messages for frontend
    const formattedMessages = messages.map(msg => ({
      id: msg.id,
      role: msg.role,
      content: msg.content,
      conversation_id: msg.conversation_id,
      conversation_title: msg.conversation_title,
      created_at: msg.created_at
    }));

    res.json({
      success: true,
      messages: formattedMessages,
      total: formattedMessages.length
    });

  } catch (error) {
    console.error('❌ History fetch error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch chat history'
    });
  }
});

/**
 * GET /api/ai/conversations
 * Get user's conversations
 */
router.get('/conversations', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user;

    console.log('📋 Fetching conversations for user:', userId);

    const conversations = await db.getConversationsByUser(userId);

    // Get message count for each conversation
    const conversationsWithStats = await Promise.all(
      conversations.map(async (conv) => {
        const messages = await db.getMessagesByConversation(conv.id);
        return {
          id: conv.id,
          title: conv.title,
          message_count: messages.length,
          created_at: conv.created_at,
          updated_at: conv.updated_at
        };
      })
    );

    res.json({
      success: true,
      conversations: conversationsWithStats,
      total: conversationsWithStats.length
    });

  } catch (error) {
    console.error('❌ Conversations fetch error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch conversations'
    });
  }
});

/**
 * POST /api/ai/conversation
 * Create a new conversation
 */
router.post('/conversation', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user;
    const { title } = req.body;

    console.log('🆕 Creating new conversation for user:', userId);

    const conversationId = await db.createConversation(userId, title);

    res.json({
      success: true,
      conversation: {
        id: conversationId,
        title: title,
        created_at: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('❌ Conversation creation error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create conversation'
    });
  }
});

/**
 * GET /api/ai/health
 * Check AI service health
 */
router.get('/health', async (req, res) => {
  try {
    const { testFoundryConnection } = require('../foundry');
    
    const isHealthy = await testFoundryConnection();
    
    res.json({
      success: true,
      healthy: isHealthy,
      timestamp: new Date().toISOString(),
      service: 'Azure AI Foundry'
    });

  } catch (error) {
    console.error('❌ Health check error:', error.message);
    res.status(500).json({
      success: false,
      healthy: false,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

module.exports = router;
