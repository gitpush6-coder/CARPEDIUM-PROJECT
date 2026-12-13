import { Router } from 'express';
import { requireDatabaseConnection } from '../middleware/databaseGuard.js';
import { submitEnquiry } from '../controllers/contactController.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/', authRateLimiter, requireDatabaseConnection, submitEnquiry);

export default router;
