const mongoose = require('mongoose');
const logger = require('../Utils/logger');

const connectDB = async () => {
  // Already connected (e.g. tests connected to mongodb-memory-server first) —
  // don't stomp the existing connection
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);

    logger.info(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    logger.error({ err: error }, 'MongoDB connection failed');
    process.exit(1);
  }
};

module.exports = connectDB;
