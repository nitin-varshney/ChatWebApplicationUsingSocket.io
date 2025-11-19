/**
 * Message Routes
 * Handles message-related endpoints
 */

const express = require('express');
const router = express.Router();
const { getMessages } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

// All message routes require authentication
// Get chat history with a specific user
router.get('/:userId', protect, getMessages);

module.exports = router;


