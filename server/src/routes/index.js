import { Router } from 'express';
import { env } from '../config/environment.js';
import { getDatabaseStatus } from '../database/connection.js';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import catalogRoutes from './catalogRoutes.js';
import designRoutes from './designRoutes.js';
import cartRoutes from './cartRoutes.js';
import wishlistRoutes from './wishlistRoutes.js';
import addressRoutes from './addressRoutes.js';
import couponRoutes from './couponRoutes.js';
import checkoutRoutes from './checkoutRoutes.js';
import orderRoutes from './orderRoutes.js';
import paymentRoutes from './paymentRoutes.js';
import contactRoutes from './contactRoutes.js';
import adminRoutes from './adminRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'carpe-diem-api',
    environment: env.nodeEnv,
    database: getDatabaseStatus(),
    timestamp: new Date().toISOString(),
  });
});

router.get('/health/live', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'live',
    timestamp: new Date().toISOString(),
  });
});

router.get('/health/ready', (_req, res) => {
  const dbStatus = getDatabaseStatus();
  const isReady = dbStatus === 'connected';
  res.status(isReady ? 200 : 503).json({
    success: isReady,
    status: isReady ? 'ready' : 'not_ready',
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/', catalogRoutes);
router.use('/designs', designRoutes);
router.use('/cart', cartRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/addresses', addressRoutes);
router.use('/coupons', couponRoutes);
router.use('/checkout', checkoutRoutes);
router.use('/orders', orderRoutes);
router.use('/payments', paymentRoutes);
router.use('/contact', contactRoutes);
router.use('/admin', adminRoutes);

export default router;
