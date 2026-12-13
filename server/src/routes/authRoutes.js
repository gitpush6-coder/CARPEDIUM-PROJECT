import { Router } from 'express';
import {
  register,
  login,
  logout,
  me,
  forgotPassword,
  resetPassword,
  adminCheck,
} from '../controllers/authController.js';
import {
  authenticate,
  optionalAuthenticate,
  authorizeRoles,
} from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';
import { validateRegisterInput, validateLoginInput } from '../validators/authValidator.js';

const router = Router();

router.post('/register', authRateLimiter, validateRegisterInput, register);
router.post('/login', authRateLimiter, validateLoginInput, login);
router.post('/logout', optionalAuthenticate, logout);
router.get('/me', authenticate, me);
router.post('/forgot-password', authRateLimiter, forgotPassword);
router.post('/reset-password', authRateLimiter, resetPassword);
router.get('/admin-check', authenticate, authorizeRoles('admin'), adminCheck);

export default router;
