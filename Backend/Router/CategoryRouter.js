import express from 'express';
import { getCategories } from '../controller/CategoryController.js';

const router = express.Router();

router.get('/', getCategories);

export default router;
