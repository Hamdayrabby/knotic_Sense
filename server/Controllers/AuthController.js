const mongoose = require('mongoose');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const User = require('../Models/User');
const ActivityLog = require('../Models/ActivityLog');
const logger = require('../Utils/logger');
const { sendMail } = require('../Utils/mailer');
const { setAuthCookie } = require('../Utils/cookies');
const { resetPasswordEmail, verificationEmail } = require('../Utils/emailTemplates');

const formatUserResponse = (user) => ({
  id: user._id,
  email: user.email,
  name: user.name,
  role: user.role,
  isVerified: user.isVerified,
  profilePicture: user.profilePicture,
  resumeStructured: user.resumeStructured,
  resumes: user.resumes,
  createdAt: user.createdAt
});

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    // Ensure req.body exists
    if (!req.body) {
      return res.status(400).json({
        success: false,
        message: 'Request body is missing. Please send JSON data.'
      });
    }

    const { email, password, name } = req.body;

    // Basic validation
    if (!email || !password || !name) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email, password, and name'
      });
    }

    // Validate email format
    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Check if mongoose is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database connection not ready. Please try again.'
      });
    }

    // Create new user
    const user = await User.create({
      email: email.toLowerCase(),
      password,
      name
    });

    // Send verification email (non-blocking — registration must succeed
    // even if mail delivery hiccups; user can resend later)
    try {
      const rawToken = crypto.randomBytes(32).toString('hex');
      user.emailVerifyToken = crypto.createHash('sha256').update(rawToken).digest('hex');
      user.emailVerifyExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
      await user.save();

      const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
      const verifyUrl = `${clientUrl}/verify-email?token=${rawToken}`;
      const mail = verificationEmail({ name: user.name, verifyUrl });
      await sendMail({ to: user.email, subject: mail.subject, text: mail.text, html: mail.html });
    } catch (mailError) {
      logger.error({ err: mailError }, 'Failed to send verification email');
    }

    // Generate JWT token
    const token = user.generateToken();

    // Set httpOnly session cookie (single source of truth)
    setAuthCookie(res, token);

    // Return success response with user data
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: formatUserResponse(user),
        token
      }
    });
  } catch (error) {
    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }

    // Handle duplicate key error (unique constraint)
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Handle other errors
    logger.error({ err: error }, 'Registration error');
    logger.error({ err: error.stack }, 'Error stack');
    res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: error.message || 'Unknown error',
      ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    // Ensure req.body exists
    if (!req.body) {
      return res.status(400).json({
        success: false,
        message: 'Request body is missing. Please send JSON data.'
      });
    }

    const { email, password } = req.body;

    // Basic validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Find user by email and include password (since it's excluded by default)
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    // Check if user exists
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Account created via Google without a local password
    if (!user.password) {
      return res.status(401).json({
        success: false,
        message: 'This account uses Google Sign-In. Please continue with Google or reset your password.'
      });
    }

    // Brute-force protection: temporarily lock after 5 failed attempts
    if (user.lockUntil && user.lockUntil > Date.now()) {
      const minutesLeft = Math.ceil((user.lockUntil - Date.now()) / (60 * 1000));
      return res.status(423).json({
        success: false,
        message: `Too many failed attempts. Account locked — try again in ${minutesLeft} minute${minutesLeft === 1 ? '' : 's'}.`
      });
    }

    // Compare password
    const isPasswordMatch = await user.comparePassword(password);

    if (!isPasswordMatch) {
      // Atomic increment so parallel attempts can't slip past the counter
      const updated = await User.findOneAndUpdate(
        { _id: user._id },
        { $inc: { loginAttempts: 1 } },
        { new: true }
      );

      if (updated.loginAttempts >= 5) {
        await User.updateOne(
          { _id: user._id },
          { $set: { lockUntil: new Date(Date.now() + 15 * 60 * 1000), loginAttempts: 0 } }
        );
        return res.status(423).json({
          success: false,
          message: 'Too many failed attempts. Account locked for 15 minutes.'
        });
      }

      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Successful login — clear any lock state
    if (user.loginAttempts > 0 || user.lockUntil) {
      await User.updateOne(
        { _id: user._id },
        { $set: { loginAttempts: 0, lockUntil: null } }
      );
    }

    // Generate JWT token
    const token = user.generateToken();

    // Set httpOnly session cookie (single source of truth)
    setAuthCookie(res, token);

    // Return success response with user data
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: formatUserResponse(user),
        token
      }
    });
  } catch (error) {
    // Handle errors
    logger.error({ err: error }, 'Login error');
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Request a password reset email
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body || {};

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your email address'
      });
    }

    const user = await User.findOne({ email: String(email).toLowerCase() });

    // Always respond with success so we don't reveal which emails are registered
    if (user) {
      // Generate a raw token; store only its SHA-256 hash on the user
      const rawToken = crypto.randomBytes(32).toString('hex');
      const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

      user.resetPasswordToken = hashedToken;
      user.resetPasswordExpires = Date.now() + 15 * 60 * 1000; // 15 minutes
      await user.save();

      const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
      const resetUrl = `${clientUrl}/reset-password?token=${rawToken}`;

      const emailContent = resetPasswordEmail({
        name: user.name,
        resetUrl,
        expiresInMinutes: 15,
      });

      try {
        await sendMail({
          to: user.email,
          subject: emailContent.subject,
          text: emailContent.text,
          html: emailContent.html,
        });
      } catch (mailError) {
        logger.error({ err: mailError }, 'Failed to send reset email');
      }
    }

    res.status(200).json({
      success: true,
      message: 'If an account exists for that email, a password reset link has been sent.'
    });
  } catch (error) {
    logger.error({ err: error }, 'Forgot password error');
    res.status(500).json({
      success: false,
      message: 'Server error while processing your request'
    });
  }
};

// @desc    Reset password using the token from the email
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body || {};

    if (!token || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Reset token and new password are required'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    // Look up by hashed token and make sure it hasn't expired
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() }
    }).select('+password +resetPasswordToken +resetPasswordExpires');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'This reset link is invalid or has expired. Please request a new one.'
      });
    }

    // Set new password (hashing happens in pre-save middleware)
    user.password = newPassword;
    // Critical: invalidate ALL existing sessions. If an attacker had a
    // stolen cookie, the reset just pulled it out from under them.
    user.tokenVersion += 1;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    await ActivityLog.create({
      user: user._id,
      userEmail: user.email,
      action: 'password_reset',
      ip: req.ip || req.connection.remoteAddress
    });

    res.status(200).json({
      success: true,
      message: 'Password has been reset successfully. You can now sign in with your new password.'
    });
  } catch (error) {
    logger.error({ err: error }, 'Reset password error');
    res.status(500).json({
      success: false,
      message: 'Server error while resetting your password'
    });
  }
};

// @desc    Verify email address with the token from the verification email
// @route   POST /api/auth/verify-email
// @access  Public
const verifyEmail = async (req, res) => {
  try {
    const { token } = req.body || {};

    if (!token) {
      return res.status(400).json({ success: false, message: 'Verification token is required' });
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      emailVerifyToken: hashedToken,
      emailVerifyExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'This verification link is invalid or has expired. Please request a new one.'
      });
    }

    user.isVerified = true;
    user.emailVerifyToken = null;
    user.emailVerifyExpires = null;
    await user.save();

    await ActivityLog.create({
      user: user._id,
      userEmail: user.email,
      action: 'email_verified',
      ip: req.ip || req.connection.remoteAddress
    });

    res.status(200).json({
      success: true,
      message: 'Email verified successfully. Thank you!'
    });
  } catch (error) {
    logger.error({ err: error }, 'Verify email error');
    res.status(500).json({ success: false, message: 'Server error while verifying your email' });
  }
};

// @desc    Login or register user with a Google ID token
// @route   POST /api/auth/google
// @access  Public
const googleLogin = async (req, res) => {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      return res.status(503).json({
        success: false,
        message: 'Google Sign-In is not configured on the server'
      });
    }

    const { credential } = req.body || {};
    if (!credential) {
      return res.status(400).json({
        success: false,
        message: 'Google credential token is required'
      });
    }

    const client = new OAuth2Client(clientId);
    let payload;
    try {
      const ticket = await client.verifyIdToken({
        idToken: credential,
        audience: clientId
      });
      payload = ticket.getPayload();
    } catch (verifyError) {
      logger.warn({ err: verifyError }, 'Invalid Google ID token');
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired Google credential'
      });
    }

    if (!payload?.email || !payload.email_verified) {
      return res.status(401).json({
        success: false,
        message: 'Google account email must be verified'
      });
    }

    const normalizedEmail = payload.email.toLowerCase();
    let user = await User.findOne({
      $or: [{ googleId: payload.sub }, { email: normalizedEmail }]
    });

    if (user) {
      if (user.isSuspended) {
        return res.status(403).json({
          success: false,
          message: 'Your account has been suspended'
        });
      }

      let modified = false;
      if (!user.googleId) {
        user.googleId = payload.sub;
        modified = true;
      }
      if (!user.isVerified) {
        user.isVerified = true;
        modified = true;
      }
      if (!user.profilePicture && payload.picture) {
        user.profilePicture = payload.picture;
        modified = true;
      }
      if (user.loginAttempts > 0 || user.lockUntil) {
        user.loginAttempts = 0;
        user.lockUntil = null;
        modified = true;
      }
      if (modified) {
        await user.save();
      }
    } else {
      if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({
          success: false,
          message: 'Database connection not ready. Please try again.'
        });
      }

      user = await User.create({
        email: normalizedEmail,
        name: payload.name || normalizedEmail.split('@')[0],
        googleId: payload.sub,
        authProvider: 'google',
        isVerified: true,
        profilePicture: payload.picture || null
      });
    }

    const token = user.generateToken();
    setAuthCookie(res, token);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: formatUserResponse(user),
        token
      }
    });
  } catch (error) {
    logger.error({ err: error }, 'Google login error');
    res.status(500).json({
      success: false,
      message: 'Server error during Google login'
    });
  }
};

module.exports = {
  register,
  login,
  googleLogin,
  forgotPassword,
  resetPassword,
  verifyEmail
};


