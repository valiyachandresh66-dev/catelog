import express from 'express';
import { getPresets } from '../controller/PresetController.js';

const router = express.Router();

router.get('/', getPresets);

export default router;
