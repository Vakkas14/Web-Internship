import express from 'express';
import asyncHandler from 'express-async-handler';
import { rateLimit } from 'express-rate-limit';
import { configured, db } from '../config/db.js';
import { fallbackProducts } from '../utils/fallbackData.js';
import { data, list, product } from '../utils/data.js';
import {
  getProducts,
  getProductById,
  deleteProduct,
  createProduct,
  updateProduct,
  createReview,
} from '../controllers/productController.js';
import { protect, isSellerOrAdmin } from '../middleware/authMiddleware.js';
import {
  idParams,
  productParams,
  productInput,
  productQuery,
  reviewInput,
  validate,
} from '../middleware/validation.js';

const router = express.Router();
const reviewLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many review submissions. Please try again later.' },
});
router.get(
  '/catalog',
  asyncHandler(async (req, res) => {
    if (!configured) return res.json(fallbackProducts);
    const rows = await list(
      db()
        .from('products')
        .select('*,category:categories(*)')
        .order('created_at', { ascending: false })
        .order('id'),
    );
    res.json(rows.map(product));
  }),
);
router.get(
  '/saved',
  protect,
  asyncHandler(async (req, res) => {
    const rows = await list(req.db.from('saved_products').select('product_id').order('product_id'));
    res.json(rows.map((row) => row.product_id));
  }),
);
router
  .route('/:id/saved')
  .all(protect, validate(idParams, 'params'))
  .put(
    asyncHandler(async (req, res) => {
      await data(
        req.db.from('saved_products').upsert({ product_id: req.params.id }, { ignoreDuplicates: true }),
      );
      res.sendStatus(204);
    }),
  )
  .delete(
    asyncHandler(async (req, res) => {
      await data(req.db.from('saved_products').delete().eq('product_id', req.params.id));
      res.sendStatus(204);
    }),
  );
router
  .route('/')
  .get(validate(productQuery, 'query'), getProducts)
  .post(
    protect,
    isSellerOrAdmin,
    validate(productInput.partial().required({ name: true, image: true, price: true, countInStock: true })),
    createProduct,
  );
router
  .route('/:id')
  .get(validate(productParams, 'params'), getProductById)
  .delete(protect, isSellerOrAdmin, validate(idParams, 'params'), deleteProduct)
  .put(
    protect,
    isSellerOrAdmin,
    validate(idParams, 'params'),
    validate(productInput.partial()),
    updateProduct,
  );
router.post('/:id/reviews', protect, reviewLimiter, validate(idParams, 'params'), validate(reviewInput), createReview);

export default router;
