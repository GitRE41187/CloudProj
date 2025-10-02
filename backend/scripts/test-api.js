#!/usr/bin/env node

/**
 * API Test Script
 * This script tests the API endpoints to ensure they're working correctly
 */

// Using built-in fetch (Node.js 18+) or fallback to axios
const axios = require('axios');
require('dotenv').config();

const API_BASE_URL = `http://localhost:${process.env.PORT || 3000}/api`;

class ApiTester {
  constructor() {
    this.token = null;
    this.testResults = [];
  }

  async makeRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    try {
      const response = await axios({
        url,
        method: options.method || 'GET',
        headers,
        data: options.body ? JSON.parse(options.body) : undefined,
      });
      
      return {
        status: response.status,
        success: true,
        data: response.data,
      };
    } catch (error) {
      return {
        status: error.response?.status || 0,
        success: false,
        error: error.message,
        data: error.response?.data,
      };
    }
  }

  async testHealth() {
    console.log('🔍 Testing health endpoint...');
    const result = await this.makeRequest('/health');
    
    if (result.success && result.data.success) {
      console.log('✅ Health check passed');
      this.testResults.push({ test: 'Health Check', status: 'PASS' });
    } else {
      console.log('❌ Health check failed:', result.error || result.data);
      this.testResults.push({ test: 'Health Check', status: 'FAIL' });
    }
  }

  async testLogin() {
    console.log('🔍 Testing login endpoint...');
    const result = await this.makeRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        name: 'Test User'
      }),
    });

    if (result.success && result.data.success && result.data.token) {
      this.token = result.data.token;
      console.log('✅ Login test passed, token received');
      this.testResults.push({ test: 'Login', status: 'PASS' });
    } else {
      console.log('❌ Login test failed:', result.error || result.data);
      this.testResults.push({ test: 'Login', status: 'FAIL' });
    }
  }

  async testProfile() {
    console.log('🔍 Testing profile endpoint...');
    const result = await this.makeRequest('/auth/profile');

    if (result.success && result.data.success) {
      console.log('✅ Profile test passed');
      this.testResults.push({ test: 'Profile', status: 'PASS' });
    } else {
      console.log('❌ Profile test failed:', result.error || result.data);
      this.testResults.push({ test: 'Profile', status: 'FAIL' });
    }
  }

  async testAiHealth() {
    console.log('🔍 Testing AI health endpoint...');
    const result = await this.makeRequest('/ai/health');

    if (result.success && result.data.success) {
      console.log('✅ AI health check passed');
      this.testResults.push({ test: 'AI Health', status: 'PASS' });
    } else {
      console.log('❌ AI health check failed:', result.error || result.data);
      this.testResults.push({ test: 'AI Health', status: 'FAIL' });
    }
  }

  async testChat() {
    console.log('🔍 Testing chat endpoint...');
    const result = await this.makeRequest('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({
        prompt: 'Hello, this is a test message'
      }),
    });

    if (result.success && result.data.success) {
      console.log('✅ Chat test passed');
      this.testResults.push({ test: 'Chat', status: 'PASS' });
    } else {
      console.log('❌ Chat test failed:', result.error || result.data);
      this.testResults.push({ test: 'Chat', status: 'FAIL' });
    }
  }

  async testHistory() {
    console.log('🔍 Testing history endpoint...');
    const result = await this.makeRequest('/ai/history');

    if (result.success && result.data.success) {
      console.log('✅ History test passed');
      this.testResults.push({ test: 'History', status: 'PASS' });
    } else {
      console.log('❌ History test failed:', result.error || result.data);
      this.testResults.push({ test: 'History', status: 'FAIL' });
    }
  }

  async runAllTests() {
    console.log('🚀 Starting API tests...\n');

    await this.testHealth();
    await this.testLogin();
    
    if (this.token) {
      await this.testProfile();
      await this.testAiHealth();
      await this.testChat();
      await this.testHistory();
    }

    this.printResults();
  }

  printResults() {
    console.log('\n📊 Test Results Summary:');
    console.log('========================');
    
    const passed = this.testResults.filter(r => r.status === 'PASS').length;
    const failed = this.testResults.filter(r => r.status === 'FAIL').length;
    
    this.testResults.forEach(result => {
      const icon = result.status === 'PASS' ? '✅' : '❌';
      console.log(`${icon} ${result.test}: ${result.status}`);
    });
    
    console.log('========================');
    console.log(`Total: ${this.testResults.length} tests`);
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${failed}`);
    
    if (failed === 0) {
      console.log('\n🎉 All tests passed!');
    } else {
      console.log('\n⚠️  Some tests failed. Check the logs above.');
    }
  }
}

// Run tests if this script is executed directly
if (require.main === module) {
  const tester = new ApiTester();
  tester.runAllTests().catch(console.error);
}

module.exports = { ApiTester };
