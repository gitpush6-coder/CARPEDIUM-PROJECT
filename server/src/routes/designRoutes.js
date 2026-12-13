import { Router } from 'express';
import multer from 'multer';
import { requireDatabaseConnection } from '../middleware/databaseGuard.js';
import {
  uploadDesign,
  listMyDesigns,
  getDesignById,
  downloadDesignFile,
  deleteDesign,
} from '../controllers/designController.js';
import { authenticate, optionalAuthenticate } from '../middleware/authMiddleware.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 20 * 1024 * 1024,
  },
});

router.post('/upload', requireDatabaseConnection, optionalAuthenticate, upload.single('designFile'), uploadDesign);
router.get('/mine', authenticate, requireDatabaseConnection, listMyDesigns);
router.get('/:id', requireDatabaseConnection, optionalAuthenticate, getDesignById);
router.get('/:id/file', requireDatabaseConnection, optionalAuthenticate, downloadDesignFile);
router.delete('/:id', requireDatabaseConnection, optionalAuthenticate, deleteDesign);

export default router;
