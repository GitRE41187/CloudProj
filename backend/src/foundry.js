const fetch = require('node-fetch');
require('dotenv').config();

/**
 * Azure AI Foundry REST API client
 */
class FoundryClient {
  constructor() {
    this.endpoint = process.env.FOUNDRY_ENDPOINT;
    this.apiKey = process.env.FOUNDRY_API_KEY;
    this.timeout = 30000; // 30 seconds
  }

  /**
   * Call Azure AI Foundry API with a prompt
   * @param {string} prompt - The user's prompt
   * @param {Object} options - Additional options
   * @returns {Promise<Object>} - AI response
   */
  async callFoundry(prompt, options = {}) {
    if (!this.endpoint || !this.apiKey) {
      throw new Error('Azure AI Foundry configuration missing. Please check FOUNDRY_ENDPOINT and FOUNDRY_API_KEY in .env');
    }

    try {
      console.log('🤖 Calling Azure AI Foundry with prompt:', prompt.substring(0, 100) + '...');

      const requestBody = {
        input: prompt,
        ...options
      };

      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
          'User-Agent': 'AI-Chat-App/1.0'
        },
        body: JSON.stringify(requestBody),
        timeout: this.timeout
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Azure AI Foundry API error:', response.status, errorText);
        throw new Error(`Azure AI Foundry API error: ${response.status} - ${errorText}`);
      }

      const result = await response.json();
      console.log('✅ Azure AI Foundry response received');
      
      return this.sanitizeResponse(result);
    } catch (error) {
      console.error('❌ Foundry API call failed:', error.message);
      
      // Return a fallback response if API fails
      return {
        success: false,
        error: error.message,
        fallback_response: "I'm sorry, I'm having trouble connecting to the AI service right now. Please try again later.",
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Sanitize and format the response from Azure AI Foundry
   * @param {Object} response - Raw response from API
   * @returns {Object} - Sanitized response
   */
  sanitizeResponse(response) {
    try {
      // Handle different response formats from Azure AI Foundry
      let content = '';
      let metadata = {};

      if (response.output) {
        // Direct output format
        content = response.output;
      } else if (response.response) {
        // Response object format
        content = response.response;
      } else if (response.text) {
        // Text field format
        content = response.text;
      } else if (response.message) {
        // Message format
        content = response.message;
      } else if (typeof response === 'string') {
        // String response
        content = response;
      } else {
        // Try to extract meaningful content
        content = JSON.stringify(response);
      }

      // Extract metadata if available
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
        content: content.toString(),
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
   * Test the connection to Azure AI Foundry
   * @returns {Promise<boolean>} - Connection test result
   */
  async testConnection() {
    try {
      console.log('🔍 Testing Azure AI Foundry connection...');
      const result = await this.callFoundry('Hello, this is a connection test.');
      console.log('✅ Azure AI Foundry connection test successful');
      return result.success;
    } catch (error) {
      console.error('❌ Azure AI Foundry connection test failed:', error.message);
      return false;
    }
  }
}

// Create singleton instance
const foundryClient = new FoundryClient();

// Export both the client and convenience function
module.exports = {
  foundryClient,
  callFoundry: (prompt, options) => foundryClient.callFoundry(prompt, options),
  testFoundryConnection: () => foundryClient.testConnection()
};
