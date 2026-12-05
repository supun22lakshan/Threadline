import { Router } from 'express';
import { auth } from '../middleware/auth';
import { getMyLoyaltyAccount } from '../controllers/loyaltyController';

const router = Router();
router.get('/me', auth, getMyLoyaltyAccount);

export default router;
