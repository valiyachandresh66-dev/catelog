import express from 'express';
import { getCatalogProducts, getCatalogProductById } from '../controller/CatalogProductController.js';

const router = express.Router();

router.get('/', getCatalogProducts);
router.get('/:id', getCatalogProductById);

export default router;
