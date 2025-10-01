import React, { useState, useEffect, useRef } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  List,
  ListItem,
  Alert,
  CircularProgress,
  AppBar,
  Toolbar,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  AccountCircle as ProfileIcon,
  Add as NewChatIcon,
  Delete as ClearIcon,
  Logout as LogoutIcon,
  Send as SendIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import ApiService from '../services/api';

export default function ChatScreen({ token, onLogout }) {
  const [messages, setMessages] = useState([]);
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [error, setError] = useState('');
  const [menuAnchor, setMenuAnchor] = useState(null);
  
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    loadRecentMessages();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadRecentMessages = async () => {
    try {
      console.log('📚 Loading recent messages...');
      
      const response = await ApiService.getChatHistory(null, 20);
      
      if (response.success) {
        setMessages(response.messages || []);
        console.log(`✅ Loaded ${response.messages.length} messages`);
      }
    } catch (error) {
      console.error('❌ Failed to load messages:', error.message);
      setError('Failed to load chat history');
    }
  };

  const sendMessage = async () => {
    if (!prompt.trim() || isLoading) return;

    const userMessage = prompt.trim();
    setPrompt('');
    setIsLoading(true);
    setError('');

    // Add user message to UI immediately
    const newUserMessage = {
      id: `temp_${Date.now()}`,
      role: 'user',
      content: userMessage,
      conversation_id: conversationId,
      created_at: new Date().toISOString(),
    };

    setMessages(prev => [...prev, newUserMessage]);

    try {
      console.log('💬 Sending message:', userMessage);
      
      const response = await ApiService.sendMessage(userMessage, conversationId);
      
      if (response.success) {
        // Update conversation ID if this is a new conversation
        if (!conversationId && response.conversationId) {
          setConversationId(response.conversationId);
        }

        // Add AI response to UI
        const aiMessage = {
          id: `ai_${Date.now()}`,
          role: 'assistant',
          content: response.response,
          conversation_id: response.conversationId,
          created_at: response.timestamp,
        };

        setMessages(prev => [...prev, aiMessage]);
        console.log('✅ Message sent successfully');
      } else {
        throw new Error(response.error || 'Failed to send message');
      }
    } catch (error) {
      console.error('❌ Failed to send message:', error.message);
      
      // Remove the temporary user message and show error
      setMessages(prev => prev.filter(msg => msg.id !== newUserMessage.id));
      setError(error.message || 'Failed to send message. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const startNewConversation = async () => {
    try {
      const response = await ApiService.createConversation('New Chat');
      
      if (response.success) {
        setConversationId(response.conversation.id);
        setMessages([]);
        alert('New conversation started!');
      }
    } catch (error) {
      setError('Failed to create new conversation');
    }
    setMenuAnchor(null);
  };

  const clearChat = () => {
    if (window.confirm('Are you sure you want to clear the current conversation?')) {
      setMessages([]);
      setConversationId(null);
    }
    setMenuAnchor(null);
  };

  const handleProfile = () => {
    navigate('/profile');
    setMenuAnchor(null);
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      onLogout();
    }
    setMenuAnchor(null);
  };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  const renderMessage = (message) => {
    const isUser = message.role === 'user';
    
    return (
      <ListItem
        key={message.id}
        sx={{
          justifyContent: isUser ? 'flex-end' : 'flex-start',
          mb: 1,
        }}
      >
        <Paper
          elevation={2}
          sx={{
            p: 2,
            maxWidth: '70%',
            backgroundColor: isUser ? 'primary.main' : 'grey.100',
            color: isUser ? 'primary.contrastText' : 'text.primary',
            borderRadius: 2,
            ...(isUser ? { borderBottomRightRadius: 0.5 } : { borderBottomLeftRadius: 0.5 }),
          }}
        >
          <Typography variant="body1" sx={{ wordBreak: 'break-word' }}>
            {message.content}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              display: 'block',
              mt: 1,
              opacity: 0.7,
              fontSize: '0.75rem',
            }}
          >
            {new Date(message.created_at).toLocaleTimeString()}
          </Typography>
        </Paper>
      </ListItem>
    );
  };

  const renderEmptyState = () => (
    <Box sx={{ textAlign: 'center', py: 4 }}>
      <Typography variant="h5" gutterBottom color="text.secondary">
        Welcome to AI Chat!
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Start a conversation by typing a message below.
      </Typography>
    </Box>
  );

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            AI Chat
          </Typography>
          <IconButton
            color="inherit"
            onClick={(e) => setMenuAnchor(e.currentTarget)}
          >
            <MoreVertIcon />
          </IconButton>
          <Menu
            anchorEl={menuAnchor}
            open={Boolean(menuAnchor)}
            onClose={() => setMenuAnchor(null)}
          >
            <MenuItem onClick={handleProfile}>
              <ListItemIcon>
                <ProfileIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Profile</ListItemText>
            </MenuItem>
            <MenuItem onClick={startNewConversation}>
              <ListItemIcon>
                <NewChatIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>New Chat</ListItemText>
            </MenuItem>
            <MenuItem onClick={clearChat}>
              <ListItemIcon>
                <ClearIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Clear Chat</ListItemText>
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <LogoutIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText>Logout</ListItemText>
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {/* Messages Area */}
      <Box sx={{ flexGrow: 1, overflow: 'auto', p: 2 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {messages.length === 0 ? (
          renderEmptyState()
        ) : (
          <List sx={{ pb: 0 }}>
            {messages.map(renderMessage)}
          </List>
        )}
        <div ref={messagesEndRef} />
      </Box>

      {/* Input Area */}
      <Paper elevation={8} sx={{ p: 2, borderRadius: 0 }}>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
          <TextField
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Type your message..."
            multiline
            maxRows={4}
            variant="outlined"
            fullWidth
            disabled={isLoading}
            onKeyPress={handleKeyPress}
            sx={{ flexGrow: 1 }}
          />
          <Button
            variant="contained"
            onClick={sendMessage}
            disabled={!prompt.trim() || isLoading}
            sx={{ minWidth: 'auto', px: 2 }}
          >
            {isLoading ? (
              <CircularProgress size={24} color="inherit" />
            ) : (
              <SendIcon />
            )}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}
