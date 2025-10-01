# AI Chat Application Setup Guide

This guide will help you set up and run the AI Chat Application on your local machine.

## Prerequisites

Before starting, make sure you have the following installed:

- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **MySQL** (v8.0 or higher) - [Download here](https://dev.mysql.com/downloads/)
- **Git** - [Download here](https://git-scm.com/)
- **Expo CLI** - Install with `npm install -g expo-cli`

## Quick Start

### 1. Clone and Setup

```bash
# Clone the repository (if from Git)
git clone <repository-url>
cd my-ai-app

# Or if you already have the files, navigate to the project directory
cd my-ai-app
```

### 2. Database Setup

#### Option A: Using the Setup Script (Recommended)

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment file
cp env.example .env

# Edit .env file with your database credentials
# Then run the database setup script
node scripts/setup-database.js
```

#### Option B: Manual Database Setup

1. Create a MySQL database named `ai_chat_app`
2. Run the SQL script in `backend/scripts/setup-database.sql`

### 3. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy and configure environment file
cp env.example .env

# Edit .env file with your configuration:
# - Database credentials
# - Azure AI Foundry endpoint and API key
# - JWT secret

# Start the backend server
npm start
```

The backend will be available at `http://localhost:3000`

### 4. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Copy and configure environment file
cp env.example .env

# Edit .env file with your backend API URL:
# API_URL=http://localhost:3000/api

# Start the Expo development server
npx expo start
```

### 5. Run the Application

1. Open the Expo Go app on your mobile device
2. Scan the QR code displayed in the terminal
3. Or press `w` to open in web browser

## Configuration

### Backend Environment Variables (.env)

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration (MySQL)
DB_HOST=localhost
DB_USER=root
DB_PASS=yourpassword
DB_NAME=ai_chat_app
DB_PORT=3306

# Azure AI Foundry Configuration
FOUNDRY_ENDPOINT=https://your-endpoint.openai.azure.com/v1/projects/your_project_id/agents/your_agent_id/invoke
FOUNDRY_API_KEY=your_api_key_here

# JWT Configuration
JWT_SECRET=supersecret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=1h

# CORS Configuration
CORS_ORIGIN=http://localhost:19006

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Frontend Environment Variables (.env)

```env
# API Configuration
API_URL=http://localhost:3000/api

# App Configuration
APP_NAME=AI Chat App
APP_VERSION=1.0.0

# Development Configuration
DEBUG_MODE=true
```

## Azure AI Foundry Setup

1. **Create an Azure AI Foundry resource** in the Azure portal
2. **Get your endpoint and API key** from the Azure portal
3. **Update the FOUNDRY_ENDPOINT and FOUNDRY_API_KEY** in your backend `.env` file

The endpoint should look like:
```
https://your-resource.openai.azure.com/v1/projects/your_project_id/agents/your_agent_id/invoke
```

## Testing the Application

### 1. Test Backend API

```bash
# Test health endpoint
curl http://localhost:3000/api/health

# Test login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"Test User"}'
```

### 2. Test Frontend

1. Open the app in Expo Go or web browser
2. Try logging in with any email address
3. Send a test message to the AI

## Troubleshooting

### Common Issues

#### Backend Issues

1. **Database Connection Error**
   - Check MySQL is running
   - Verify database credentials in `.env`
   - Ensure database `ai_chat_app` exists

2. **Azure AI Foundry Error**
   - Verify endpoint URL format
   - Check API key is correct
   - Ensure Azure resource is active

3. **Port Already in Use**
   - Change PORT in `.env` file
   - Kill existing process on port 3000

#### Frontend Issues

1. **Cannot Connect to Backend**
   - Check backend is running
   - Verify API_URL in frontend `.env`
   - Check CORS settings

2. **Expo Issues**
   - Clear Expo cache: `expo start -c`
   - Restart Expo development server

### Getting Help

1. Check the console logs for error messages
2. Verify all environment variables are set correctly
3. Ensure all dependencies are installed
4. Check that all required services are running

## Production Deployment

For production deployment:

1. **Update environment variables** for production
2. **Use a production database** (Azure Database for MySQL)
3. **Set up proper SSL certificates**
4. **Configure proper CORS origins**
5. **Use environment-specific JWT secrets**
6. **Set up monitoring and logging**

## API Documentation

### Authentication Endpoints

- `POST /api/auth/login` - User login
- `POST /api/auth/verify` - Verify JWT token
- `POST /api/auth/refresh` - Refresh JWT token
- `GET /api/auth/profile` - Get user profile

### AI Chat Endpoints

- `POST /api/ai/chat` - Send message to AI
- `GET /api/ai/history` - Get chat history
- `GET /api/ai/conversations` - Get user conversations
- `GET /api/ai/health` - Check AI service health

## Support

If you encounter any issues:

1. Check this setup guide
2. Review the error logs
3. Verify your configuration
4. Test each component individually

Happy coding! 🚀
