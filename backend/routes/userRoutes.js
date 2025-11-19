/**
 * User Routes
 * Handles user-related endpoints
 */

const express = require('express');
const router = express.Router();
const { getAllUsers } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

// All user routes require authentication
router.get('/', protect, getAllUsers);

module.exports = router;


