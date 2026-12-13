import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { getProfile, updateProfile, updatePassword } from '../controllers/userController.js';

const router = Router();

router.use(authenticate);

router.get('/me', getProfile);
router.patch('/me', updateProfile);
router.patch('/me/password', updatePassword);

export default router;
