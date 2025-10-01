import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginScreen from './src/screens/LoginScreen';
import ChatScreen from './src/screens/ChatScreen';
import ProfileScreen from './src/screens/ProfileScreen';

export default function App() {
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored token on app start
    checkStoredToken();
  }, []);

  const checkStoredToken = () => {
    try {
      const storedToken = localStorage.getItem('userToken');
      if (storedToken) {
        setToken(storedToken);
      }
    } catch (error) {
      console.error('Error checking stored token:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = (newToken) => {
    try {
      localStorage.setItem('userToken', newToken);
      setToken(newToken);
    } catch (error) {
      console.error('Error storing token:', error);
    }
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem('userToken');
      setToken(null);
    } catch (error) {
      console.error('Error removing token:', error);
    }
  };

  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh' 
      }}>
        Loading...
      </div>
    );
  }

  return (
    <Routes>
      {token ? (
        <>
          <Route 
            path="/chat" 
            element={
              <ChatScreen 
                token={token} 
                onLogout={handleLogout}
              />
            } 
          />
          <Route 
            path="/profile" 
            element={
              <ProfileScreen 
                token={token} 
                onLogout={handleLogout}
              />
            } 
          />
          <Route path="/" element={<Navigate to="/chat" replace />} />
        </>
      ) : (
        <>
          <Route 
            path="/login" 
            element={
              <LoginScreen 
                onLogin={handleLogin} 
              />
            } 
          />
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </>
      )}
    </Routes>
  );
}
