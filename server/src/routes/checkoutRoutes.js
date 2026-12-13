import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { previewCheckout } from '../controllers/orderController.js';

const router = Router();

router.post('/preview', authenticate, previewCheckout);

export default router;
