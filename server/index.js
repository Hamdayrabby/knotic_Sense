const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, '.env') });
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
require('dotenv').config();


// ── Validate required environment variables before anything else ──
const requiredEnvVars = ['MONGO_URI', 'JWT_SECRET'];
const missing = requiredEnvVars.filter(key => !process.env[key]);
if (missing.length > 0) {
  logger.error(`FATAL: Missing required environment variables: ${missing.join(', ')}`);
  logger.error('Please check your .env file. See .env.example for reference.');
  process.exit(1);
}

const app = require('./app');

const logger = require('./Utils/logger');
const PORT = process.env.PORT || 3000;

// Start server
const server = app.listen(PORT, () => {
  logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  
  // Initialize Cron Scheduler — only on the designated leader instance so
  // multiple server replicas don't send duplicate reminder emails
  if (process.env.ENABLE_SCHEDULER !== 'false') {
    const { initScheduler } = require('./Utils/scheduler');
    initScheduler();
  } else {
    logger.info('[Scheduler] Disabled on this instance (ENABLE_SCHEDULER=false)');
  }
});

// ── Graceful shutdown ──
const gracefulShutdown = (signal) => {
  logger.info(`${signal} received. Starting graceful shutdown...`);
  server.close(() => {
    logger.info('HTTP server closed.');
    mongoose.connection.close(false).then(() => {
      logger.info('MongoDB connection closed.');
      process.exit(0);
    });
  });

  // Force exit after 10 seconds if graceful shutdown fails
  setTimeout(() => {
    logger.error('Forced shutdown after timeout.');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error({ err: err }, 'Unhandled Rejection');
  server.close(() => {
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  logger.error({ err: err }, 'Uncaught Exception');
  process.exit(1);
});
