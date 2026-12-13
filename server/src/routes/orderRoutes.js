import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { createOrder, getMyOrders, getOrderById } from '../controllers/orderController.js';

const router = Router();

router.use(authenticate);

router.post('/', createOrder);
router.get('/my-orders', getMyOrders);
router.get('/:id', getOrderById);

export default router;
