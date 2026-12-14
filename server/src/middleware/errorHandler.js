import { env } from '../config/environment.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || 500;
  const hideInternalMessage = statusCode >= 500 && env.nodeEnv === 'production' && !err.expose;
  const response = {
    success: false,
    message: hideInternalMessage
      ? 'Internal server error'
      : err.message || 'Internal server error',
  };

  if (env.nodeEnv !== 'production' && err.stack) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
}
