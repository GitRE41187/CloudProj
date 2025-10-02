const { AzureOpenAI } = require('openai');
require('dotenv').config();

/**
 * Azure OpenAI client for chat completions
 */
class AzureOpenAIClient {
  constructor() {
    this.endpoint = process.env.AZURE_OPENAI_ENDPOINT;
    this.apiKey = process.env.AZURE_OPENAI_API_KEY;
    this.deployment = process.env.AZURE_OPENAI_DEPLOYMENT || 'gpt-4';
    this.model = process.env.AZURE_OPENAI_MODEL || 'gpt-4';
    this.apiVersion = process.env.AZURE_OPENAI_API_VERSION || '2024-04-01-preview';
    
    if (!this.endpoint || !this.apiKey) {
      throw new Error('Azure OpenAI configuration missing. Please check AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_API_KEY in .env');
    }

    // Initialize the Azure OpenAI client
    this.client = new AzureOpenAI({
      endpoint: this.endpoint,
      apiKey: this.apiKey,
      deployment: this.deployment,
      apiVersion: this.apiVersion
    });
  }

  /**
   * Create a chat completion
   * @param {Array} messages - Array of message objects with role and content
   * @param {Object} options - Additional options for the completion
   * @returns {Promise<Object>} - AI response
   */
  async createChatCompletion(messages, options = {}) {
    try {
      console.log('🤖 Calling Azure OpenAI with messages:', messages.length, 'messages');

      const completionOptions = {
        messages: messages,
        max_tokens: options.max_tokens || 4096,
        temperature: options.temperature || 1,
        top_p: options.top_p || 1,
        model: this.model
      };

      const response = await this.client.chat.completions.create(completionOptions);

      if (response?.error !== undefined && response.status !== "200") {
        throw response.error;
      }

      console.log('✅ Azure OpenAI response received');
      
      return this.sanitizeResponse(response);
    } catch (error) {
      console.error('❌ Azure OpenAI API call failed:', error.message);
      
      return {
        success: false,
        error: error.message,
        fallback_response: "I'm sorry, I'm having trouble connecting to the AI service right now. Please try again later.",
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Create a streaming chat completion
   * @param {Array} messages - Array of message objects with role and content
   * @param {Object} options - Additional options for the completion
   * @returns {AsyncGenerator} - Streaming response generator
   */
  async* createStreamingChatCompletion(messages, options = {}) {
    try {
      console.log('🤖 Calling Azure OpenAI with streaming for messages:', messages.length, 'messages');

      const completionOptions = {
        messages: messages,
        max_tokens: options.max_tokens || 4096,
        temperature: options.temperature || 1,
        top_p: options.top_p || 1,
        model: this.model,
        stream: true
      };

      const response = await this.client.chat.completions.create(completionOptions);

      for await (const part of response) {
        const content = part.choices[0]?.delta?.content || '';
        if (content) {
          yield {
            success: true,
            content: content,
            finished: false,
            timestamp: new Date().toISOString()
          };
        }
      }

      // Send final completion signal
      yield {
        success: true,
        content: '',
        finished: true,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      console.error('❌ Azure OpenAI streaming API call failed:', error.message);
      
      yield {
        success: false,
        error: error.message,
        fallback_response: "I'm sorry, I'm having trouble connecting to the AI service right now. Please try again later.",
        finished: true,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Sanitize and format the response from Azure OpenAI
   * @param {Object} response - Raw response from API
   * @returns {Object} - Sanitized response
   */
  sanitizeResponse(response) {
    try {
      let content = '';
      let metadata = {};

      if (response.choices && response.choices.length > 0) {
        content = response.choices[0].message?.content || '';
      }

      // Extract metadata
      if (response.usage) {
        metadata.usage = response.usage;
      }
      if (response.model) {
        metadata.model = response.model;
      }
      if (response.id) {
        metadata.request_id = response.id;
      }

      return {
        success: true,
        content: content,
        metadata: metadata,
        timestamp: new Date().toISOString(),
        raw_response: response // Keep original for debugging
      };
    } catch (error) {
      console.error('❌ Error sanitizing response:', error.message);
      return {
        success: false,
        content: 'Error processing AI response',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Test the connection to Azure OpenAI
   * @returns {Promise<boolean>} - Connection test result
   */
  async testConnection() {
    try {
      console.log('🔍 Testing Azure OpenAI connection...');
      
      const testMessages = [
        { role: "system", content: "You are a helpful assistant." },
        { role: "user", content: "Hello, this is a connection test." }
      ];
      
      const result = await this.createChatCompletion(testMessages);
      console.log('✅ Azure OpenAI connection test successful');
      return result.success;
    } catch (error) {
      console.error('❌ Azure OpenAI connection test failed:', error.message);
      return false;
    }
  }

  /**
   * Format conversation history for Azure OpenAI
   * @param {Array} messages - Array of message objects from database
   * @returns {Array} - Formatted messages for Azure OpenAI
   */
  formatMessages(messages) {
    return messages.map(msg => ({
      role: msg.role,
      content: msg.content
    }));
  }
}

// Create singleton instance
const azureOpenAIClient = new AzureOpenAIClient();

// Export both the client and convenience functions
module.exports = {
  azureOpenAIClient,
  createChatCompletion: (messages, options) => azureOpenAIClient.createChatCompletion(messages, options),
  createStreamingChatCompletion: (messages, options) => azureOpenAIClient.createStreamingChatCompletion(messages, options),
  testAzureOpenAIConnection: () => azureOpenAIClient.testConnection(),
  formatMessages: (messages) => azureOpenAIClient.formatMessages(messages)
};
