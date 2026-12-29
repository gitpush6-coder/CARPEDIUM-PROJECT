import { Router } from 'express';
import { requireDatabaseConnection } from '../middleware/databaseGuard.js';
import {
  listProducts,
  getProductBySlug,
  listCategories,
  listCollections,
  getProductMedia,
} from '../controllers/catalogController.js';

const router = Router();

router.get('/products', requireDatabaseConnection, listProducts);
router.get('/products/media/:filename', getProductMedia);
router.get('/products/:slug', requireDatabaseConnection, getProductBySlug);
router.get('/categories', requireDatabaseConnection, listCategories);
router.get('/collections', requireDatabaseConnection, listCollections);

export default router;
