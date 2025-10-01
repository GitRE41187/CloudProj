#!/usr/bin/env node

/**
 * Database Setup Script
 * This script sets up the MySQL database for the AI Chat Application
 */

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function setupDatabase() {
  let connection;
  
  try {
    console.log('🔧 Setting up AI Chat Application database...');
    
    // Create connection without specifying database (to create it)
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      port: process.env.DB_PORT || 3306,
      multipleStatements: true
    });

    console.log('✅ Connected to MySQL server');

    // Read and execute SQL setup script
    const sqlPath = path.join(__dirname, 'setup-database.sql');
    const sqlScript = fs.readFileSync(sqlPath, 'utf8');

    console.log('📖 Executing database setup script...');
    await connection.execute(sqlScript);
    
    console.log('✅ Database and tables created successfully');
    
    // Test the setup by querying tables
    console.log('🔍 Verifying database setup...');
    
    await connection.execute('USE ai_chat_app');
    
    const [tables] = await connection.execute('SHOW TABLES');
    console.log('📋 Created tables:', tables.map(t => Object.values(t)[0]));
    
    const [userCount] = await connection.execute('SELECT COUNT(*) as count FROM users');
    console.log('👥 Users in database:', userCount[0].count);
    
    console.log('🎉 Database setup completed successfully!');
    console.log('');
    console.log('📝 Next steps:');
    console.log('1. Update your .env file with the correct database credentials');
    console.log('2. Start the backend server with: npm start');
    console.log('3. Test the API endpoints');
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('💡 Check your database credentials in .env file');
    } else if (error.code === 'ECONNREFUSED') {
      console.error('💡 Make sure MySQL server is running');
    }
    
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run the setup if this script is executed directly
if (require.main === module) {
  setupDatabase();
}

module.exports = { setupDatabase };
