import { Router } from 'express';
import { requireDatabaseConnection } from '../middleware/databaseGuard.js';
import { validateCoupon } from '../controllers/couponController.js';

const router = Router();

router.post('/validate', requireDatabaseConnection, validateCoupon);

export default router;
