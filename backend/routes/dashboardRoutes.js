import express from 'express';
const router = express.Router();
import {
  getAdminDashboard,
  getSellerDashboard,
} from '../controllers/dashboardController.js';
import { protect, admin, isSeller } from '../middleware/authMiddleware.js';

router.route('/admin').get(protect, admin, getAdminDashboard);
router.route('/seller').get(protect, isSeller, getSellerDashboard);

export default router;
