const express = require('express');
const router = express.Router();
const { authenticate } = require('../Middleware/authMiddleware');
const { updateProfile, updatePassword, logoutAll, resendVerification } = require('../Controllers/UserController');

// All user routes require authentication
router.use(authenticate);

// @route   PUT /api/user/profile
// @desc    Update user profile (name, email)
// @access  Private
router.put('/profile', updateProfile);

// @route   PUT /api/user/password
// @desc    Update user password
// @access  Private
router.put('/password', updatePassword);

// @route   POST /api/user/logout-all
// @desc    Log out from all devices (invalidates every issued token)
// @access  Private
router.post('/logout-all', logoutAll);

// @route   POST /api/user/resend-verification
// @desc    Resend the email verification link
// @access  Private
router.post('/resend-verification', resendVerification);

module.exports = router;
