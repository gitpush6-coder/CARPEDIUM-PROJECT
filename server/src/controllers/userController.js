import { env } from '../config/environment.js';
import { getAuthCookieOptions } from './authController.js';
import {
  getCurrentUser,
  updateUserProfile,
  changeUserPassword,
} from '../services/authService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/apiError.js';

export const getProfile = asyncHandler(async (req, res) => {
  const user = await getCurrentUser(req.user._id);
  res.status(200).json({ success: true, data: { user } });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body || {};
  if (name !== undefined && (typeof name !== 'string' || name.trim().length < 2)) {
    throw new AppError('Name must be at least 2 characters', 400);
  }
  const user = await updateUserProfile(req.user._id, { name, phone });
  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: { user },
  });
});

export const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || typeof newPassword !== 'string' || newPassword.length < 8) {
    throw new AppError(
      'Current password and a new password of at least 8 characters are required',
      400
    );
  }
  if (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/\d/.test(newPassword)) {
    throw new AppError(
      'New password must include uppercase, lowercase, and numeric characters',
      400
    );
  }
  const { user, token } = await changeUserPassword(req.user._id, {
    currentPassword,
    newPassword,
  });
  res.cookie(env.cookieName, token, getAuthCookieOptions());
  res.status(200).json({
    success: true,
    message: 'Password updated successfully',
    data: { user },
  });
});
