/**
 * Test script for Azure OpenAI integration
 * Run with: node scripts/test-azure-openai.js
 */

require('dotenv').config();
const { createChatCompletion, createStreamingChatCompletion, testAzureOpenAIConnection } = require('../src/azureOpenAI');

async function testBasicChat() {
  console.log('🧪 Testing basic chat completion...');
  
  try {
    const messages = [
      { role: "system", content: "You are a helpful assistant." },
      { role: "user", content: "Hello! Can you tell me a short joke?" }
    ];

    const response = await createChatCompletion(messages);
    
    if (response.success) {
      console.log('✅ Basic chat test successful');
      console.log('Response:', response.content);
      console.log('Metadata:', response.metadata);
    } else {
      console.log('❌ Basic chat test failed:', response.error);
    }
  } catch (error) {
    console.error('❌ Basic chat test error:', error.message);
  }
}

async function testStreamingChat() {
  console.log('\n🧪 Testing streaming chat completion...');
  
  try {
    const messages = [
      { role: "system", content: "You are a helpful assistant." },
      { role: "user", content: "Tell me a short story about a robot." }
    ];

    console.log('Streaming response:');
    let fullResponse = '';
    
    for await (const chunk of createStreamingChatCompletion(messages)) {
      if (chunk.success && chunk.content) {
        process.stdout.write(chunk.content);
        fullResponse += chunk.content;
      } else if (chunk.finished) {
        console.log('\n✅ Streaming chat test completed');
        console.log('Full response length:', fullResponse.length);
        break;
      } else if (!chunk.success) {
        console.log('\n❌ Streaming chat test failed:', chunk.error);
        break;
      }
    }
  } catch (error) {
    console.error('❌ Streaming chat test error:', error.message);
  }
}

async function testConnection() {
  console.log('\n🧪 Testing Azure OpenAI connection...');
  
  try {
    const isHealthy = await testAzureOpenAIConnection();
    
    if (isHealthy) {
      console.log('✅ Connection test successful');
    } else {
      console.log('❌ Connection test failed');
    }
  } catch (error) {
    console.error('❌ Connection test error:', error.message);
  }
}

async function runTests() {
  console.log('🚀 Starting Azure OpenAI integration tests...\n');
  
  // Check if required environment variables are set
  if (!process.env.AZURE_OPENAI_ENDPOINT || !process.env.AZURE_OPENAI_API_KEY) {
    console.error('❌ Missing required environment variables:');
    console.error('   AZURE_OPENAI_ENDPOINT:', process.env.AZURE_OPENAI_ENDPOINT ? '✅' : '❌');
    console.error('   AZURE_OPENAI_API_KEY:', process.env.AZURE_OPENAI_API_KEY ? '✅' : '❌');
    console.error('\nPlease set these variables in your .env file');
    return;
  }

  await testConnection();
  await testBasicChat();
  await testStreamingChat();
  
  console.log('\n🎉 All tests completed!');
}

// Run tests if this script is executed directly
if (require.main === module) {
  runTests().catch(console.error);
}

module.exports = { testBasicChat, testStreamingChat, testConnection };
