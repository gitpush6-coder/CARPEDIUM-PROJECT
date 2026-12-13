import mongoose from 'mongoose';

export function requireDatabaseConnection(_req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: 'Database is not connected. Configure MONGODB_URI in server/.env and try again.',
    });
  }
  next();
}
