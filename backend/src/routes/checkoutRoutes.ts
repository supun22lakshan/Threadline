import { Router } from 'express';
import { auth } from '../middleware/auth';
import { quoteCart } from '../controllers/checkoutController';

const router = Router();
router.post('/quote', auth, quoteCart);

export default router;
