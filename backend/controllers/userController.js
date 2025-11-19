/**
 * User Controller
 * Handles user-related operations
 */

const User = require('../models/User');

/**
 * Get all users (excluding current user)
 * GET /api/users
 */
const getAllUsers = async (req, res) => {
  try {
    // Get all users except the current authenticated user
    const users = await User.find({ _id: { $ne: req.user._id } }).select(
      '-password'
    );

    res.status(200).json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error fetching users' });
  }
};

module.exports = { getAllUsers };


