/**
 * Socket Context
 * Manages Socket.io connection and real-time communication
 */

import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

// Create Socket Context
const SocketContext = createContext();

/**
 * Custom hook to use Socket Context
 * @returns {Object} - Socket context value
 */
export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

/**
 * Socket Provider Component
 * Manages Socket.io connection and provides socket methods
 */
export const SocketProvider = ({ children }) => {
  const { token, user, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [typingUsers, setTypingUsers] = useState({}); // { roomId: { userId, userName } }
  const typingTimeoutRef = useRef({});

  /**
   * Initialize Socket.io connection when user is authenticated
   */
  useEffect(() => {
    if (isAuthenticated && token && user) {
      // Create socket connection with authentication
      const newSocket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000', {
        auth: {
          token: token,
        },
        transports: ['websocket', 'polling'],
      });

      // Connection successful
      newSocket.on('connect', () => {
        console.log('Socket connected:', newSocket.id);
        setConnected(true);

        // Emit connect_user event to confirm connection
        newSocket.emit('connect_user');
      });

      // Connection error
      newSocket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        setConnected(false);
      });

      // User connected confirmation
      newSocket.on('user_connected', (data) => {
        console.log('User connected confirmation:', data);
      });

      // User online status update
      newSocket.on('user_online', (data) => {
        console.log('User online:', data);
      });

      // User offline status update
      newSocket.on('user_offline', (data) => {
        console.log('User offline:', data);
      });

      // Room joined confirmation
      newSocket.on('room_joined', (data) => {
        console.log('Room joined:', data);
      });

      // Error handler
      newSocket.on('error', (error) => {
        console.error('Socket error:', error);
      });

      // Disconnect handler
      newSocket.on('disconnect', () => {
        console.log('Socket disconnected');
        setConnected(false);
      });

      setSocket(newSocket);

      // Cleanup on unmount
      return () => {
        newSocket.close();
        setSocket(null);
        setConnected(false);
      };
    } else {
      // Disconnect socket if user is not authenticated
      if (socket) {
        socket.close();
        setSocket(null);
        setConnected(false);
      }
    }
  }, [isAuthenticated, token, user]);

  /**
   * Join a private room with another user
   * @param {string} otherUserId - ID of the other user
   */
  const joinRoom = (otherUserId) => {
    if (socket && connected) {
      socket.emit('join_private_room', otherUserId);
    }
  };

  /**
   * Send a private message to another user
   * @param {string} receiverId - ID of the receiver
   * @param {string} message - Message text
   */
  const sendMessage = (receiverId, message) => {
    if (socket && connected) {
      socket.emit('send_private_message', { receiverId, message });
    }
  };

  /**
   * Generate room ID for two users (same logic as backend)
   * @param {string} userId1 - First user ID
   * @param {string} userId2 - Second user ID
   * @returns {string} - Room ID
   */
  const getRoomId = (userId1, userId2) => {
    const sortedIds = [userId1, userId2].sort();
    return `${sortedIds[0]}_${sortedIds[1]}`;
  };

  /**
   * Emit typing indicator
   * @param {string} receiverId - ID of the receiver
   */
  const emitTyping = (receiverId) => {
    if (socket && connected && user) {
      socket.emit('typing', { receiverId });

      // Clear existing timeout
      const roomId = getRoomId(user._id, receiverId);
      if (typingTimeoutRef.current[roomId]) {
        clearTimeout(typingTimeoutRef.current[roomId]);
      }

      // Set timeout to stop typing after 3 seconds
      typingTimeoutRef.current[roomId] = setTimeout(() => {
        emitStopTyping(receiverId);
      }, 3000);
    }
  };

  /**
   * Emit stop typing indicator
   * @param {string} receiverId - ID of the receiver
   */
  const emitStopTyping = (receiverId) => {
    if (socket && connected) {
      socket.emit('stop_typing', { receiverId });
    }
  };

  /**
   * Listen for typing events
   */
  useEffect(() => {
    if (socket && user) {
      const handleTyping = (data) => {
        // Only show typing indicator if it's not from current user
        // The userId in data is the person typing, receiverId is us (current user)
        if (data.userId !== user._id) {
          // Room ID is between the typing user and current user
          const roomId = getRoomId(user._id, data.userId);
          setTypingUsers((prev) => ({
            ...prev,
            [roomId]: { userId: data.userId, userName: data.userName },
          }));

          // Clear typing indicator after 3 seconds
          setTimeout(() => {
            setTypingUsers((prev) => {
              const updated = { ...prev };
              delete updated[roomId];
              return updated;
            });
          }, 3000);
        }
      };

      const handleStopTyping = (data) => {
        // Only clear typing indicator if it's not from current user
        if (data.userId !== user._id) {
          // Room ID is between the typing user and current user
          const roomId = getRoomId(user._id, data.userId);
          setTypingUsers((prev) => {
            const updated = { ...prev };
            delete updated[roomId];
            return updated;
          });
        }
      };

      socket.on('typing', handleTyping);
      socket.on('stop_typing', handleStopTyping);

      return () => {
        socket.off('typing', handleTyping);
        socket.off('stop_typing', handleStopTyping);
      };
    }
  }, [socket, user]);

  const value = {
    socket,
    connected,
    joinRoom,
    sendMessage,
    emitTyping,
    emitStopTyping,
    typingUsers,
    getRoomId,
  };

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
};

