import { env } from '../config/environment.js';
import {
  registerCustomer,
  loginUser,
  revokeUserTokens,
  getCurrentUser,
  requestPasswordReset,
  resetPasswordWithToken,
} from '../services/authService.js';

export function getAuthCookieOptions() {
  const isProduction = env.nodeEnv === 'production';
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
}

export async function register(req, res, next) {
  try {
    const { name, email, password, phone } = req.body;
    const { user, token } = await registerCustomer({ name, email, password, phone });

    res.cookie(env.cookieName, token, getAuthCookieOptions());

    res.status(201).json({
      success: true,
      message: 'Customer account registered successfully',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const { user, token } = await loginUser({ email, password });

    res.cookie(env.cookieName, token, getAuthCookieOptions());

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
}

export async function logout(req, res, next) {
  try {
    if (req.user?._id) {
      await revokeUserTokens(req.user._id);
    }

    const cookieOptions = getAuthCookieOptions();
    res.clearCookie(env.cookieName, {
      httpOnly: cookieOptions.httpOnly,
      secure: cookieOptions.secure,
      sameSite: cookieOptions.sameSite,
      path: cookieOptions.path,
    });

    res.status(200).json({
      success: true,
      message: 'Logged out and active session tokens revoked.',
    });
  } catch (error) {
    next(error);
  }
}

export async function me(req, res, next) {
  try {
    const user = await getCurrentUser(req.user._id);
    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body || {};
    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }
    const result = await requestPasswordReset(email);
    res.status(200).json({
      success: true,
      message:
        'If an account exists for that email, a reset token has been generated (email delivery provider not yet configured).',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body || {};
    if (typeof token !== 'string' || !token.trim()) {
      return res.status(400).json({ success: false, message: 'Reset token is required' });
    }
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters',
      });
    }
    await resetPasswordWithToken({ token: token.trim(), newPassword: password });
    res.status(200).json({
      success: true,
      message: 'Password has been reset successfully. Please sign in.',
    });
  } catch (error) {
    next(error);
  }
}

export function adminCheck(req, res) {
  res.status(200).json({
    success: true,
    message: 'Admin access verified',
    data: { role: req.user.role },
  });
}
