import axios from 'axios';

// API Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    
    // Configure axios defaults
    axios.defaults.baseURL = this.baseURL;
    axios.defaults.headers.common['Content-Type'] = 'application/json';
  }

  /**
   * Get stored authentication token
   */
  getToken() {
    try {
      return localStorage.getItem('userToken');
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  }

  /**
   * Make HTTP request with authentication
   */
  async makeRequest(endpoint, options = {}) {
    const token = this.getToken();
    
    const config = {
      ...options,
      headers: {
        ...options.headers,
      },
    };

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    try {
      console.log(`🌐 API Request: ${config.method || 'GET'} ${endpoint}`);
      
      const response = await axios.request({
        url: endpoint,
        ...config,
      });

      console.log(`✅ API Response: ${config.method || 'GET'} ${endpoint} - Success`);
      return response.data;
    } catch (error) {
      console.error(`❌ API Error: ${config.method || 'GET'} ${endpoint}`, error.message);
      
      if (error.response) {
        throw new Error(error.response.data?.error || `HTTP ${error.response.status}: ${error.response.statusText}`);
      } else {
        throw error;
      }
    }
  }

  /**
   * Authentication API calls
   */
  async login(email, name = null) {
    return this.makeRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, name }),
    });
  }

  async verifyToken() {
    return this.makeRequest('/auth/verify', {
      method: 'POST',
    });
  }

  async refreshToken() {
    return this.makeRequest('/auth/refresh', {
      method: 'POST',
    });
  }

  async getProfile() {
    return this.makeRequest('/auth/profile', {
      method: 'GET',
    });
  }

  async getUserProfile() {
    return this.makeRequest('/auth/profile', {
      method: 'GET',
    });
  }

  /**
   * AI Chat API calls
   */
  async sendMessage(prompt, conversationId = null) {
    return this.makeRequest('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ prompt, conversationId }),
    });
  }

  async getChatHistory(conversationId = null, limit = 50) {
    const params = new URLSearchParams();
    if (conversationId) params.append('conversationId', conversationId);
    if (limit) params.append('limit', limit.toString());

    return this.makeRequest(`/ai/history?${params.toString()}`, {
      method: 'GET',
    });
  }

  async getConversations() {
    return this.makeRequest('/ai/conversations', {
      method: 'GET',
    });
  }

  async createConversation(title = null) {
    return this.makeRequest('/ai/conversation', {
      method: 'POST',
      body: JSON.stringify({ title }),
    });
  }

  async checkAiHealth() {
    return this.makeRequest('/ai/health', {
      method: 'GET',
    });
  }

  /**
   * Utility methods
   */
  async checkConnection() {
    try {
      const response = await axios.get('/health');
      return response.status === 200;
    } catch (error) {
      console.error('Connection check failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export default new ApiService();
