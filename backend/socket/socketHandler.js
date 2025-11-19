/**
 * Socket.io Handler
 * Manages all socket.io events for real-time one-to-one chat
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { saveMessage } = require('../controllers/messageController');

// Store active users and their socket IDs
const activeUsers = new Map(); // userId -> socketId
const userSockets = new Map(); // socketId -> userId

/**
 * Authenticate socket connection using JWT token
 * @param {Object} socket - Socket.io socket instance
 * @param {Function} next - Next middleware function
 */
const authenticateSocket = async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error('Authentication error: No token provided'));
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from database
    const user = await User.findById(decoded.id);

    if (!user) {
      return next(new Error('Authentication error: User not found'));
    }

    // Attach user to socket for later use
    socket.userId = user._id.toString();
    socket.user = user;

    next();
  } catch (error) {
    console.error('Socket authentication error:', error);
    next(new Error('Authentication error: Invalid token'));
  }
};

/**
 * Generate room ID for two users
 * Sorts IDs to ensure consistent room naming regardless of sender/receiver order
 * @param {string} userId1 - First user ID
 * @param {string} userId2 - Second user ID
 * @returns {string} - Room ID
 */
const getRoomId = (userId1, userId2) => {
  const sortedIds = [userId1, userId2].sort();
  return `${sortedIds[0]}_${sortedIds[1]}`;
};

/**
 * Setup socket.io event handlers
 * @param {Object} io - Socket.io server instance
 */
const setupSocketHandlers = (io) => {
  // Apply authentication middleware
  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    const userId = socket.userId;
    const userName = socket.user.name;

    console.log(`User connected: ${userName} (${userId})`);

    // Store user's socket ID
    activeUsers.set(userId, socket.id);
    userSockets.set(socket.id, userId);

    // Mark user as online in database
    User.findByIdAndUpdate(userId, { online: true }, { new: true })
      .then(() => {
        // Emit to all clients that this user is now online
        io.emit('user_online', { userId, online: true });
      })
      .catch((error) => {
        console.error('Error updating user online status:', error);
      });

    /**
     * Event: connect_user
     * Client emits this to confirm connection
     * Server responds with connection confirmation
     */
    socket.on('connect_user', () => {
      socket.emit('user_connected', {
        userId,
        message: 'Successfully connected to chat server',
      });
    });

    /**
     * Event: join_private_room
     * Client emits this to join a private chat room with another user
     * @param {string} otherUserId - ID of the other user in the chat
     */
    socket.on('join_private_room', (otherUserId) => {
      if (!otherUserId) {
        return socket.emit('error', { message: 'User ID is required' });
      }

      const roomId = getRoomId(userId, otherUserId);
      socket.join(roomId);

      console.log(`User ${userName} joined room: ${roomId}`);

      socket.emit('room_joined', {
        roomId,
        otherUserId,
        message: `Joined private room with user ${otherUserId}`,
      });
    });

    /**
     * Event: send_private_message
     * Client emits this to send a message to another user
     * @param {Object} data - { receiverId, message }
     */
    socket.on('send_private_message', async (data) => {
      try {
        const { receiverId, message } = data;

        if (!receiverId || !message) {
          return socket.emit('error', {
            message: 'Receiver ID and message are required',
          });
        }

        // Save message to database
        const savedMessage = await saveMessage({
          senderId: userId,
          receiverId,
          message,
        });

        // Get room ID for this conversation
        const roomId = getRoomId(userId, receiverId);

        // Emit message to all clients in the room (both sender and receiver)
        io.to(roomId).emit('receive_private_message', {
          _id: savedMessage._id,
          senderId: savedMessage.senderId,
          receiverId: savedMessage.receiverId,
          message: savedMessage.message,
          timestamp: savedMessage.timestamp,
          sender: {
            _id: savedMessage.senderId._id,
            name: savedMessage.senderId.name,
            email: savedMessage.senderId.email,
            avatar: savedMessage.senderId.avatar,
          },
          receiver: {
            _id: savedMessage.receiverId._id,
            name: savedMessage.receiverId.name,
            email: savedMessage.receiverId.email,
            avatar: savedMessage.receiverId.avatar,
          },
        });

        console.log(
          `Message sent from ${userName} to ${receiverId} in room ${roomId}`
        );
      } catch (error) {
        console.error('Error sending private message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    /**
     * Event: typing
     * Client emits this when user starts typing
     * @param {Object} data - { receiverId }
     */
    socket.on('typing', (data) => {
      const { receiverId } = data;

      if (!receiverId) {
        return;
      }

      const roomId = getRoomId(userId, receiverId);

      // Emit typing indicator to all clients in room except sender
      socket.to(roomId).emit('typing', {
        userId,
        userName,
        receiverId,
      });
    });

    /**
     * Event: stop_typing
     * Client emits this when user stops typing
     * @param {Object} data - { receiverId }
     */
    socket.on('stop_typing', (data) => {
      const { receiverId } = data;

      if (!receiverId) {
        return;
      }

      const roomId = getRoomId(userId, receiverId);

      // Emit stop typing indicator to all clients in room except sender
      socket.to(roomId).emit('stop_typing', {
        userId,
        receiverId,
      });
    });

    /**
     * Event: disconnect
     * Fired when client disconnects
     */
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${userName} (${userId})`);

      // Remove user from active users
      activeUsers.delete(userId);
      userSockets.delete(socket.id);

      // Mark user as offline in database
      User.findByIdAndUpdate(userId, { online: false }, { new: true })
        .then(() => {
          // Emit to all clients that this user is now offline
          io.emit('user_offline', { userId, online: false });
        })
        .catch((error) => {
          console.error('Error updating user offline status:', error);
        });
    });
  });
};

module.exports = { setupSocketHandlers };


