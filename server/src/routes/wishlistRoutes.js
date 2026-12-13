import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import {
  getWishlist,
  addWishlistItem,
  removeWishlistItem,
} from '../controllers/wishlistController.js';

const router = Router();

router.use(authenticate);

router.get('/', getWishlist);
router.post('/items', addWishlistItem);
router.delete('/items/:productId', removeWishlistItem);

export default router;
