const mysql = require('mysql2/promise');
require('dotenv').config();

// Create MySQL connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  acquireTimeout: 60000,
  timeout: 60000,
  reconnect: true
});

// Test database connection
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Database connected successfully');
    connection.release();
    
    // Initialize database tables
    await initializeTables();
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
}

// Initialize database tables
async function initializeTables() {
  try {
    // Create users table
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Create conversations table
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS conversations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        title VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // Create messages table
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        conversation_id INT NOT NULL,
        user_id INT NOT NULL,
        role ENUM('user', 'assistant') NOT NULL,
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    console.log('✅ Database tables initialized successfully');
  } catch (error) {
    console.error('❌ Failed to initialize database tables:', error.message);
  }
}

// Database helper functions
const db = {
  // User operations
  async createUser(email, name = null) {
    try {
      // First try to insert the user
      const [result] = await pool.execute(
        'INSERT INTO users (email, name) VALUES (?, ?)',
        [email, name]
      );
      return result.insertId;
    } catch (error) {
      // If user already exists (duplicate key error), get the existing user
      if (error.code === 'ER_DUP_ENTRY') {
        const user = await this.getUserByEmail(email);
        if (user) {
          // Update name if provided and different
          if (name && name !== user.name) {
            await pool.execute(
              'UPDATE users SET name = ? WHERE email = ?',
              [name, email]
            );
          }
          return user.id;
        }
        throw new Error('User exists but could not be retrieved');
      }
      throw error;
    }
  },

  async getUserByEmail(email) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
  },

  async getUserById(userId) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [userId]);
    return rows[0];
  },

  // Conversation operations
  async createConversation(userId, title = null) {
    try {
      // First verify the user exists
      const user = await this.getUserById(userId);
      if (!user) {
        throw new Error(`User with ID ${userId} does not exist`);
      }

      const [result] = await pool.execute(
        'INSERT INTO conversations (user_id, title) VALUES (?, ?)',
        [userId, title]
      );
      return result.insertId;
    } catch (error) {
      console.error('❌ Error creating conversation:', error.message);
      throw error;
    }
  },

  async getConversationsByUser(userId) {
    const [rows] = await pool.execute(
      'SELECT * FROM conversations WHERE user_id = ? ORDER BY updated_at DESC',
      [userId]
    );
    return rows;
  },

  // Message operations
  async createMessage(conversationId, userId, role, content) {
    const [result] = await pool.execute(
      'INSERT INTO messages (conversation_id, user_id, role, content) VALUES (?, ?, ?, ?)',
      [conversationId, userId, role, content]
    );
    return result.insertId;
  },

  async getMessagesByConversation(conversationId) {
    const [rows] = await pool.execute(
      'SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC',
      [conversationId]
    );
    return rows;
  },

  async getRecentMessages(userId, limit = 50) {
    const [rows] = await pool.execute(`
      SELECT m.*, c.title as conversation_title 
      FROM messages m 
      JOIN conversations c ON m.conversation_id = c.id 
      WHERE m.user_id = ? 
      ORDER BY m.created_at DESC 
      LIMIT ?
    `, [userId, limit]);
    return rows;
  }
};

// Initialize database connection on module load
testConnection();

module.exports = { pool, db };
