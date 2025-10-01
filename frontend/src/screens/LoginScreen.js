import React, { useState } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  CircularProgress,
  Divider,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ApiService from '../services/api';

export default function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleLogin = async () => {
    // Clear previous errors
    setError('');

    // Validate input
    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);

    try {
      console.log('🔐 Attempting login for:', email);
      
      const response = await ApiService.login(email.trim(), name.trim() || null);
      
      if (response.success && response.token) {
        console.log('✅ Login successful');
        onLogin(response.token);
        
        // Show success message and navigate
        alert(`Welcome to AI Chat, ${response.user.name || response.user.email}!`);
        navigate('/chat');
      } else {
        throw new Error(response.error || 'Login failed');
      }
    } catch (error) {
      console.error('❌ Login error:', error.message);
      setError(error.message || 'Unable to connect to the server. Please check your internet connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    const guestEmail = `guest_${Date.now()}@example.com`;
    const guestName = 'Guest User';
    
    setEmail(guestEmail);
    setName(guestName);
    
    // Automatically login as guest
    setIsLoading(true);
    setError('');
    
    try {
      const response = await ApiService.login(guestEmail, guestName);
      
      if (response.success && response.token) {
        onLogin(response.token);
        alert('Welcome Guest! You are now logged in as a guest user.');
        navigate('/chat');
      }
    } catch (error) {
      setError('Failed to login as guest. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter') {
      handleLogin();
    }
  };

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          py: 4,
        }}
      >
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography variant="h3" component="h1" gutterBottom color="primary" fontWeight="bold">
            AI Chat App
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Chat with AI powered by Azure AI Foundry
          </Typography>
        </Box>

        <Paper elevation={4} sx={{ p: 4, width: '100%', borderRadius: 2 }}>
          <Typography variant="h4" component="h2" gutterBottom textAlign="center" color="text.primary">
            Sign In
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <TextField
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            fullWidth
            margin="normal"
            variant="outlined"
            autoComplete="email"
            autoFocus
            disabled={isLoading}
            onKeyPress={handleKeyPress}
          />

          <TextField
            label="Name (Optional)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth
            margin="normal"
            variant="outlined"
            autoComplete="name"
            disabled={isLoading}
            onKeyPress={handleKeyPress}
          />

          <Button
            variant="contained"
            onClick={handleLogin}
            fullWidth
            size="large"
            disabled={isLoading}
            sx={{ mt: 2, mb: 2 }}
          >
            {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
          </Button>

          <Divider sx={{ my: 2 }}>
            <Typography variant="body2" color="text.secondary">
              OR
            </Typography>
          </Divider>

          <Button
            variant="outlined"
            onClick={handleGuestLogin}
            fullWidth
            size="large"
            disabled={isLoading}
          >
            Continue as Guest
          </Button>
        </Paper>

        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            By signing in, you agree to our Terms of Service and Privacy Policy
          </Typography>
        </Box>
      </Box>
    </Container>
  );
}
