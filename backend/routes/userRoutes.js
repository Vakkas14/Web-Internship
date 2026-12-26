import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { authUser, registerUser, refreshSession, getUserProfile, updateUserProfile, getUsers, deleteUser, getUserById, updateUser } from '../controllers/userController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import { adminUserUpdate, credentials, idParams, profileUpdate, refresh, registration, validate } from '../middleware/validation.js';

const router = express.Router();
const limit = (max) => rateLimit({
  windowMs: 15 * 60 * 1000, limit: max, standardHeaders: 'draft-8', legacyHeaders: false,
  message: { message: 'Too many requests. Please try again later.' },
});
router.use(limit(250));
router.route('/').post(limit(15), validate(registration), registerUser).get(protect, admin, getUsers);
router.post('/login', limit(15), validate(credentials), authUser);
router.post('/refresh', limit(60), validate(refresh), refreshSession);
router.route('/profile').get(protect, getUserProfile).put(protect, validate(profileUpdate), updateUserProfile);
router.route('/:id')
  .delete(protect, admin, validate(idParams, 'params'), deleteUser)
  .get(protect, admin, validate(idParams, 'params'), getUserById)
  .put(protect, admin, validate(idParams, 'params'), validate(adminUserUpdate), updateUser);

export default router;
