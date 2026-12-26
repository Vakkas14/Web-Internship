import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { addOrderItems, getOrderById, updateOrderToPaid, getMyOrders, getOrders, getSellerOrders, updateOrderToDelivered } from '../controllers/orderController.js';
import { protect, admin, isSeller, isSellerOrAdmin } from '../middleware/authMiddleware.js';
import { checkoutInput, idParams, validate } from '../middleware/validation.js';

const router = express.Router();
const orderLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many order requests. Please try again later.' },
});
router.use(protect);
router.route('/').post(orderLimiter, validate(checkoutInput), addOrderItems).get(admin, getOrders);
router.get('/myorders', getMyOrders);
router.get('/seller', isSeller, getSellerOrders);
router.get('/:id', validate(idParams, 'params'), getOrderById);
router.put('/:id/pay', admin, validate(idParams, 'params'), updateOrderToPaid);
router.put('/:id/deliver', isSellerOrAdmin, validate(idParams, 'params'), updateOrderToDelivered);

export default router;
