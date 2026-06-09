import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import * as paymentController from '../controllers/payment.controller';

const router = Router();

// Apply authentication middleware to all routes
router.use(authenticate);

router.get('/job/:id', paymentController.getPaymentByJob);
router.post('/job/:id/calculate', paymentController.calculatePayment);
router.patch('/:id/status', paymentController.updatePaymentStatus);

export default router;
