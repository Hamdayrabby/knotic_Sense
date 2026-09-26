const jwt = require('jsonwebtoken');
const User = require('../Models/User');

const logger = require('../Utils/logger');
// @desc    Protect routes - Verify JWT token and authenticate user
// @access  Private
const authenticate = async (req, res, next) => {
  try {
    let token;

    // Check for token in httpOnly cookie first (preferred)
    if (req.cookies && req.cookies.knotic_token) {
      token = req.cookies.knotic_token;
    }
    // Fallback: check Authorization header (backward compatibility)
    else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Check if token exists
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this route. Please provide a token.'
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Find user by ID from token payload
      const user = await User.findById(decoded.id);

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User not found. Token is invalid.'
        });
      }

      // Block suspended users
      if (user.isSuspended) {
        return res.status(403).json({
          success: false,
          message: 'Your account has been suspended. Please contact support.'
        });
      }

      // Reject tokens issued before a credential change (password reset/change,
      // email change, "log out everywhere"). The DB is the source of truth.
      if (decoded.tokenVersion !== user.tokenVersion) {
        return res.status(401).json({
          success: false,
          message: 'Your session is no longer valid. Please log in again.'
        });
      }

      // Attach user to request object
      req.user = user;
      next();
    } catch (error) {
      // Handle JWT verification errors
      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          message: 'Invalid token. Please provide a valid token.'
        });
      }

      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token has expired. Please login again.'
        });
      }

      return res.status(401).json({
        success: false,
        message: 'Token verification failed.'
      });
    }
  } catch (error) {
    logger.error({ err: error }, 'Authentication middleware error');
    res.status(500).json({
      success: false,
      message: 'Server error during authentication',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Authorize routes - Check if user has required role
// @access  Private (should be used after authenticate middleware)
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user.role}' is not authorized to access this route`
      });
    }

    next();
  };
};

module.exports = {
  authenticate,
  authorize
};
