import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { env } from '../config/environment.js';
import { AppError } from '../utils/apiError.js';

function ensureDatabaseConnected() {
  if (mongoose.connection.readyState !== 1) {
    throw new AppError(
      'Database is not connected. Configure MONGODB_URI in server/.env and restart the server.',
      503
    );
  }
}

function signAccessToken(user) {
  if (!env.jwtSecret) {
    throw new AppError('JWT_SECRET is not configured on the server', 500);
  }
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      tokenVersion: user.tokenVersion ?? 0,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export async function registerCustomer({ name, email, password, phone }) {
  ensureDatabaseConnected();
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('An account with this email already exists', 409);
  }

  const passwordHash = await User.hashPassword(password);

  const user = await User.create({
    name,
    email,
    passwordHash,
    phone,
    role: 'customer',
  });

  const token = signAccessToken(user);
  return { user: user.toJSON(), token };
}

export async function loginUser({ email, password }) {
  ensureDatabaseConnected();
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  if (!user.isActive) {
    throw new AppError('Account is disabled. Please contact support.', 403);
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = signAccessToken(user);
  return { user: user.toJSON(), token };
}

export async function revokeUserTokens(userId) {
  if (mongoose.connection.readyState !== 1 || !userId) return;
  await User.findByIdAndUpdate(userId, { $inc: { tokenVersion: 1 } });
}

export async function getCurrentUser(userId) {
  ensureDatabaseConnected();
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return user.toJSON();
}

export async function updateUserProfile(userId, { name, phone }) {
  ensureDatabaseConnected();
  const updates = {};
  if (typeof name === 'string' && name.trim().length >= 2) {
    updates.name = name.trim();
  }
  if (phone !== undefined) {
    updates.phone = typeof phone === 'string' && phone.trim() ? phone.trim() : undefined;
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!user) {
    throw new AppError('User not found', 404);
  }
  return user.toJSON();
}

export async function changeUserPassword(userId, { currentPassword, newPassword }) {
  ensureDatabaseConnected();
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const valid = await user.comparePassword(currentPassword);
  if (!valid) {
    throw new AppError('Current password is incorrect', 401);
  }

  user.passwordHash = await User.hashPassword(newPassword);
  user.tokenVersion += 1;
  await user.save();

  const token = signAccessToken(user);
  return { user: user.toJSON(), token };
}

export async function requestPasswordReset(email) {
  ensureDatabaseConnected();
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || !user.isActive) {
    return { requested: true, emailSent: false };
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

  user.passwordResetTokenHash = tokenHash;
  user.passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
  await user.save();

  return {
    requested: true,
    emailSent: false,
    ...(env.nodeEnv !== 'production' ? { devResetToken: rawToken } : {}),
  };
}

export async function resetPasswordWithToken({ token, newPassword }) {
  ensureDatabaseConnected();
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() },
  }).select('+passwordHash +passwordResetTokenHash +passwordResetExpiresAt');

  if (!user) {
    throw new AppError('Invalid or expired password reset token', 400);
  }

  user.passwordHash = await User.hashPassword(newPassword);
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpiresAt = undefined;
  user.tokenVersion += 1;
  await user.save();

  return { reset: true };
}
