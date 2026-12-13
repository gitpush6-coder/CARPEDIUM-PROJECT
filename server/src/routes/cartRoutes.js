import { Router } from 'express';
import { requireDatabaseConnection } from '../middleware/databaseGuard.js';
import {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
  applyCartCoupon,
  removeCartCoupon,
  mergeGuestCart,
} from '../controllers/cartController.js';
import { authenticate, optionalAuthenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', requireDatabaseConnection, optionalAuthenticate, getCart);
router.post('/items', requireDatabaseConnection, optionalAuthenticate, addCartItem);
router.patch('/items/:itemId', requireDatabaseConnection, optionalAuthenticate, updateCartItem);
router.delete('/items/:itemId', requireDatabaseConnection, optionalAuthenticate, removeCartItem);
router.delete('/', requireDatabaseConnection, optionalAuthenticate, clearCart);
router.post('/coupon', requireDatabaseConnection, optionalAuthenticate, applyCartCoupon);
router.delete('/coupon', requireDatabaseConnection, optionalAuthenticate, removeCartCoupon);
router.post('/merge', authenticate, requireDatabaseConnection, mergeGuestCart);

export default router;
