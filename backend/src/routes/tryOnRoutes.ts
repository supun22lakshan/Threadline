import { Router } from 'express';
import { auth } from '../middleware/auth';
import { createTryOnPreview } from '../controllers/tryOnController';

const router = Router();
router.post('/', auth, createTryOnPreview);

export default router;
