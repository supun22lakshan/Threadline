import { Router } from 'express';
import { checkout, paymentNotify, getPaymentStatus } from '../controllers/paymentController';

const router = Router();

router.post('/checkout', checkout);
router.post('/notify', paymentNotify);
router.get('/status/:orderId', getPaymentStatus);

export default router;
