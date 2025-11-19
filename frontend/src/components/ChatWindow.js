/**
 * ChatWindow Component
 * Displays chat interface with messages, input, and typing indicator
 */

import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { Form, Button, InputGroup, Spinner, Alert } from 'react-bootstrap';
import MessageBubble from './MessageBubble';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import { messageAPI } from '../utils/api';

/**
 * ChatWindow Component
 * @param {Object} props
 * @param {Object} props.selectedUser - Currently selected user to chat with
 */
const ChatWindow = ({ selectedUser }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { user: currentUser } = useAuth();
  const { socket, connected, joinRoom, sendMessage, emitTyping, emitStopTyping, typingUsers, getRoomId } = useSocket();

  // Ref for messages container to handle scrolling
  const messagesContainerRef = useRef(null);

  /**
   * Scroll to bottom of messages container
   */
  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  };

  /**
   * Load chat history when user is selected
   */
  useEffect(() => {
    if (selectedUser) {
      const loadMessages = async () => {
        try {
          setLoading(true);
          setError(null);
          const response = await messageAPI.getMessages(selectedUser._id);
          setMessages(response.data);

          // Join private room
          if (connected) joinRoom(selectedUser._id);
        } catch (err) {
          console.error('Error loading messages:', err);
          setError('Failed to load messages');
        } finally {
          setLoading(false);
        }
      };

      loadMessages();
    } else {
      setMessages([]);
    }
  }, [selectedUser, connected, joinRoom]);

  /**
   * Scroll to bottom whenever messages change
   */
  useLayoutEffect(() => {
    scrollToBottom();
  }, [messages]);

  /**
   * Listen for new messages from socket
   */
  useEffect(() => {
    if (socket && selectedUser) {
      const handleReceiveMessage = (messageData) => {
        if (
          messageData.senderId._id === selectedUser._id ||
          messageData.receiverId._id === selectedUser._id
        ) {
          setMessages((prev) => [...prev, messageData]);
        }
      };
      socket.on('receive_private_message', handleReceiveMessage);
      return () => socket.off('receive_private_message', handleReceiveMessage);
    }
  }, [socket, selectedUser]);

  /**
   * Handle form submission
   */
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser || !connected) return;

    sendMessage(selectedUser._id, newMessage.trim());
    setNewMessage('');
    emitStopTyping(selectedUser._id);
  };

  /**
   * Handle input change with typing indicator
   */
  const handleInputChange = (e) => {
    setNewMessage(e.target.value);
    if (selectedUser && connected) emitTyping(selectedUser._id);
  };

  const roomId = selectedUser ? getRoomId(currentUser._id, selectedUser._id) : null;
  const typingUser = roomId ? typingUsers[roomId] : null;

  if (!selectedUser) {
    return (
      <div className="h-100 d-flex align-items-center justify-content-center bg-light">
        <div className="text-center text-muted">
          <h5>Select a user to start chatting</h5>
          <p>Choose a user from the list to begin a conversation</p>
        </div>
      </div>
    );
  }

  return (
    // Make the chat window a full height flex column
    <div className="d-flex flex-column h-100 bg-white">
      {/* Chat Header */}
      <div className="p-3 border-bottom bg-light">
        <div className="d-flex align-items-center">
          <div
            className="rounded-circle bg-primary d-flex align-items-center justify-content-center me-2"
            style={{ width: '40px', height: '40px', color: 'white', fontSize: '16px', fontWeight: 'bold' }}
          >
            {selectedUser.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h5 className="mb-0">{selectedUser.name}</h5>
            <small className="text-muted">{selectedUser.online ? 'Online' : 'Offline'}</small>
          </div>
        </div>
      </div>

      {/* Messages Container */}
      <div
        ref={messagesContainerRef}
        className="flex-grow-1 overflow-auto p-3"
        style={{
          backgroundColor: '#f8f9fa',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {loading ? (
          <div className="d-flex justify-content-center align-items-center h-100">
            <Spinner animation="border" variant="primary" />
          </div>
        ) : error ? (
          <Alert variant="danger">{error}</Alert>
        ) : messages.length === 0 ? (
          <div className="text-center text-muted mt-5">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <MessageBubble key={message._id} message={message} />
            ))}

            {/* Typing indicator */}
            {typingUser && (
              <div className="d-flex mb-3">
                <div
                  className="px-3 py-2 rounded"
                  style={{
                    backgroundColor: '#e9ecef',
                    maxWidth: '70px',
                  }}
                >
                  <div className="d-flex gap-1">
                    <div
                      className="rounded-circle bg-secondary"
                      style={{
                        width: '8px',
                        height: '8px',
                        animation: 'bounce 1.4s infinite',
                      }}
                    />
                    <div
                      className="rounded-circle bg-secondary"
                      style={{
                        width: '8px',
                        height: '8px',
                        animation: 'bounce 1.4s infinite 0.2s',
                      }}
                    />
                    <div
                      className="rounded-circle bg-secondary"
                      style={{
                        width: '8px',
                        height: '8px',
                        animation: 'bounce 1.4s infinite 0.4s',
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Input Area (fixed at bottom) */}
      <div className="p-3 border-top bg-white">
        {!connected && (
          <Alert variant="warning" className="mb-2 py-2">
            <small>Connecting to server...</small>
          </Alert>
        )}
        <Form onSubmit={handleSubmit}>
          <InputGroup>
            <Form.Control
              type="text"
              placeholder="Type a message..."
              value={newMessage}
              onChange={handleInputChange}
              disabled={!connected}
            />
            <Button
              variant="primary"
              type="submit"
              disabled={!newMessage.trim() || !connected}
            >
              Send
            </Button>
          </InputGroup>
        </Form>
      </div>
    </div>
  );
};

export default ChatWindow;
