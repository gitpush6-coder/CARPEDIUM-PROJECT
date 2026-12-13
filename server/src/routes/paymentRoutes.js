import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import {
  getPaymentConfigStatus,
  createPaymentOrder,
  verifyPayment,
  handleWebhook,
} from '../controllers/paymentController.js';

const router = Router();

router.get('/status', getPaymentConfigStatus);
router.post('/create', authenticate, createPaymentOrder);
router.post('/verify', authenticate, verifyPayment);
router.post('/webhook', handleWebhook);

export default router;
