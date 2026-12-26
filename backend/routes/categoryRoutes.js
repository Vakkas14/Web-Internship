import express from 'express';
import { getCategories, getCategoryById, createCategory, updateCategory, deleteCategory } from '../controllers/categoryController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import { categoryInput, categoryParams, idParams, validate } from '../middleware/validation.js';

const router = express.Router();
router.route('/').get(getCategories).post(protect, admin, validate(categoryInput), createCategory);
router.route('/:id')
  .get(validate(categoryParams, 'params'), getCategoryById)
  .put(protect, admin, validate(idParams, 'params'), validate(categoryInput.partial()), updateCategory)
  .delete(protect, admin, validate(idParams, 'params'), deleteCategory);

export default router;
