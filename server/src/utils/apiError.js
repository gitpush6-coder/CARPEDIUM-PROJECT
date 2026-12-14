import mongoose from 'mongoose';

export class AppError extends Error {
  constructor(message, statusCode = 500, { expose = false } = {}) {
    super(message);
    this.statusCode = statusCode;
    this.expose = Boolean(expose || statusCode < 500);
  }
}

export function assertValidObjectId(id, label = 'Resource ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label}`, 400);
  }
}
