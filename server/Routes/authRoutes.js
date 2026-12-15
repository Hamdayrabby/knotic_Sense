const express = require('express');
const router = express.Router();
const { register, login, googleLogin, forgotPassword, resetPassword, verifyEmail } = require('../Controllers/AuthController');
const { clearAuthCookie } = require('../Utils/cookies');

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', register);

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', login);

// @route   POST /api/auth/google
// @desc    Login or register using a Google ID token
// @access  Public
router.post('/google', googleLogin);

// @route   POST /api/auth/forgot-password
// @desc    Send a password reset link to the user's email
// @access  Public
router.post('/forgot-password', forgotPassword);

// @route   POST /api/auth/reset-password
// @desc    Reset password using the token from the reset email
// @access  Public
router.post('/reset-password', resetPassword);

// @route   POST /api/auth/verify-email
// @desc    Verify email address using the token from the verification email
// @access  Public
router.post('/verify-email', verifyEmail);

// @route   POST /api/auth/logout
// @desc    Logout user (clear httpOnly cookie)
// @access  Public
router.post('/logout', (req, res) => {
  clearAuthCookie(res);
  res.status(200).json({ success: true, message: 'Logged out successfully' });
});

module.exports = router;
