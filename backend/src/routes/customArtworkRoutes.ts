import { Router } from 'express';
import { auth } from '../middleware/auth';
import { getCustomArtwork, uploadCustomArtwork } from '../controllers/customArtworkController';

const router = Router();
router.post('/', auth, uploadCustomArtwork);
router.get('/:id', auth, getCustomArtwork);

export default router;
