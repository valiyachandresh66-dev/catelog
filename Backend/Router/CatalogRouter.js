import express from 'express';
import {
  generateCatalog,
  getCatalogs,
  getCatalogById,
  updateCatalog,
  deleteCatalog,
  downloadCatalog,
} from '../controller/CatalogController.js';
import authMiddleware from '../Middleware/user.js';

const router = express.Router();

// All catalog routes require authentication
router.post('/', authMiddleware, generateCatalog);
router.get('/', authMiddleware, getCatalogs);
router.get('/download/:id', authMiddleware, downloadCatalog);
router.get('/:id', authMiddleware, getCatalogById);
router.put('/:id', authMiddleware, updateCatalog);
router.delete('/:id', authMiddleware, deleteCatalog);

export default router;
