/**
 * Message Controller
 * Handles message-related operations
 */

const Message = require('../models/Message');
const User = require('../models/User');

/**
 * Get chat history with a specific user
 * GET /api/messages/:userId
 * Returns messages between current user and specified user
 */
const getMessages = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user._id;

    // Validate that userId is provided
    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    // Find all messages where:
    // - Current user is sender and userId is receiver, OR
    // - Current user is receiver and userId is sender
    const messages = await Message.find({
      $or: [
        { senderId: currentUserId, receiverId: userId },
        { senderId: userId, receiverId: currentUserId },
      ],
    })
      .populate('senderId', 'name email avatar')
      .populate('receiverId', 'name email avatar')
      .sort({ timestamp: 1 }); // Sort by timestamp ascending (oldest first)

    res.status(200).json(messages);
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ message: 'Server error fetching messages' });
  }
};

/**
 * Save a message to database
 * This is called from socket.io when a message is sent
 * @param {Object} messageData - Message data { senderId, receiverId, message }
 * @returns {Promise<Object>} - Saved message with populated user data
 */
const saveMessage = async (messageData) => {
  try {
    const { senderId, receiverId, message } = messageData;

    // Create and save message
    const newMessage = await Message.create({
      senderId,
      receiverId,
      message,
      timestamp: new Date(),
    });

    // Populate sender and receiver data
    await newMessage.populate('senderId', 'name email avatar');
    await newMessage.populate('receiverId', 'name email avatar');

    return newMessage;
  } catch (error) {
    console.error('Save message error:', error);
    throw error;
  }
};

module.exports = { getMessages, saveMessage };


