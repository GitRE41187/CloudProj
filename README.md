# AI Chat Application

A full-stack AI chat application built with React Native (Expo) frontend and Node.js/Express backend, integrated with Azure AI Foundry and MySQL database.

## Architecture

- **Frontend**: React Native (Expo) with navigation
- **Backend**: Node.js + Express + MySQL + Azure AI Foundry
- **Authentication**: JWT-based authentication
- **Database**: MySQL for conversation history
- **AI Integration**: Azure AI Foundry REST API

## Project Structure

```
my-ai-app/
├── backend/                # Node.js + Express + MySQL + Azure AI Foundry
│   ├── src/
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── chat.js
│   │   │   └── index.js
│   │   ├── db.js           # MySQL connection pool
│   │   ├── foundry.js      # Azure AI Foundry REST client
│   │   ├── server.js       # Express entrypoint
│   │   └── middleware.js   # JWT auth middleware
│   ├── package.json
│   └── .env.example
│
├── frontend/               # React Native (Expo)
│   ├── App.js
│   ├── screens/
│   │   ├── LoginScreen.js
│   │   └── ChatScreen.js
│   ├── components/
│   │   └── MessageBubble.js
│   ├── package.json
│   └── .env.example
│
└── README.md
```

## Setup Instructions

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy environment file and configure:
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your configuration:
   - Database credentials
   - Azure AI Foundry endpoint and API key
   - JWT secret

5. Start the server:
   ```bash
   npm start
   ```

### Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy environment file and configure:
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your backend API URL

5. Start the development server:
   ```bash
   npx expo start
   ```

## API Endpoints

- `POST /api/auth/login` - User authentication
- `POST /api/ai/chat` - Send chat message to AI
- `GET /api/ai/history` - Get chat history
- `GET /api/user/profile` - Get user profile

## Features

- JWT-based authentication
- Real-time AI chat with Azure AI Foundry
- Conversation history storage
- Modern React Native UI
- Secure API endpoints
- Error handling and validation
