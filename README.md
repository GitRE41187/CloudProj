# AI Chat Application

A full-stack AI chat application built with React Native (Expo) frontend and Node.js/Express backend, integrated with Azure AI Foundry and MySQL database.

## Architecture

- **Frontend**: React Native (Expo) with navigation
- **Backend**: Node.js + Express + MySQL + Azure AI Foundry
- **Authentication**: JWT-based authentication
- **Database**: MySQL for conversation history
- **AI Integration**: Azure AI Foundry REST API

## Azure OpenAI Resource Setup

Before setting up the application, you need to create an Azure OpenAI resource. Follow these steps:

### 1. Create Azure OpenAI Resource

1. **Sign in to Azure Portal**
   - Go to [portal.azure.com](https://portal.azure.com)
   - Sign in with your Azure account

2. **Create a new resource**
   - Click "Create a resource" (+ icon)
   - Search for "Azure OpenAI"
   - Select "Azure OpenAI" from the results
   - Click "Create"

3. **Configure the resource**
   - **Subscription**: Select your Azure subscription
   - **Resource Group**: Create new or select existing resource group
   - **Region**: Choose a region that supports Azure OpenAI (e.g., East US, West Europe)
   - **Name**: Enter a unique name for your resource
   - **Pricing Tier**: Select "Standard S0" (or appropriate tier)
   - Click "Review + create" then "Create"

### 2. Deploy a Model

1. **Navigate to your resource**
   - Go to your newly created Azure OpenAI resource
   - In the left sidebar, click "Model deployments"

2. **Create a new deployment**
   - Click "Create new deployment"
   - **Model**: Select a model (e.g., "gpt-35-turbo" or "gpt-4")
   - **Model version**: Choose the latest version
   - **Deployment name**: Enter a name (e.g., "gpt-35-turbo")
   - Click "Create"

### 3. Get API Credentials

1. **Access Keys**
   - In your Azure OpenAI resource, go to "Keys and Endpoint"
   - Copy **Key 1** or **Key 2** (you'll use this as your API key)

2. **Endpoint URL**
   - Copy the **Endpoint** URL from the same page
   - It should look like: `https://your-resource-name.openai.azure.com/`

3. **Deployment Name**
   - Note the deployment name you created in step 2

### 4. Configure Environment Variables

Update your backend `.env` file with the Azure OpenAI credentials:

```env
AZURE_OPENAI_ENDPOINT=https://your-resource-name.openai.azure.com/
AZURE_OPENAI_API_KEY=your-api-key-here
AZURE_OPENAI_DEPLOYMENT_NAME=your-deployment-name
```

### 5. Important Notes

- **Access Request**: Azure OpenAI may require access approval. You might need to request access through the Azure portal.
- **Regional Availability**: Not all regions support Azure OpenAI. Check [Azure OpenAI regional availability](https://azure.microsoft.com/en-us/explore/global-infrastructure/products-by-region/?products=azure-openai).
- **Costs**: Azure OpenAI usage is billed based on tokens consumed. Monitor your usage in the Azure portal.
- **Rate Limits**: Be aware of rate limits for your chosen pricing tier.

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
