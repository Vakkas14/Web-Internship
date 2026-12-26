import asyncHandler from 'express-async-handler';
import { configured, db } from '../config/db.js';
import { fallbackProducts } from '../utils/fallbackData.js';
import { data, one, product, result } from '../utils/data.js';
import { HttpError } from '../middleware/errorMiddleware.js';

const fields = '*,category:categories(*)';
const productValues = ({ category, image, countInStock, modelUrl, ...values }) => ({
  ...values, category_id: category, image_url: image, count_in_stock: countInStock, model_url: modelUrl,
});

export const getProducts = asyncHandler(async (req, res) => {
  const { pageNumber: page, keyword, seller } = req.query;
  const start = (page - 1) * 8;
  if (!configured) {
    const products = fallbackProducts.filter((item) => item.name.toLowerCase().includes(keyword.toLowerCase()));
    return res.json({ products: products.slice(start, start + 8), page, pages: Math.max(1, Math.ceil(products.length / 8)) });
  }
  let query = db().from('products').select(fields, { count: 'exact' });
  if (seller) query = query.eq('seller_id', seller);
  if (keyword) query = query.ilike('name', '%' + keyword.replace(/[\\%_]/g, '\\$&') + '%');
  const { data: rows, count } = await result(query.order('created_at', { ascending: false }).order('id').range(start, start + 7));
  res.json({ products: rows.map(product), page, pages: Math.max(1, Math.ceil(count / 8)) });
});

export const getProductById = asyncHandler(async (req, res) => {
  if (configured && req.params.id.length === 36) {
    return res.json(product(await one(db().from('products').select(fields + ',reviews(*)').eq('id', req.params.id), 'Product')));
  }
  const item = fallbackProducts.find((entry) => entry._id === req.params.id);
  if (!item) throw new HttpError(404, 'Product not found');
  res.json(item);
});

export const createProduct = asyncHandler(async (req, res) => {
  const row = await one(req.db.from('products').insert({ ...productValues(req.body), seller_id: req.user._id })
    .select(fields), 'Product');
  res.status(201).json(product(row));
});

export const updateProduct = asyncHandler(async (req, res) => {
  const query = Object.keys(req.body).length ? req.db.from('products').update(productValues(req.body)).select(fields)
    : req.db.from('products').select(fields);
  const row = await one(query.eq('id', req.params.id), 'Product');
  res.json(product(row));
});

export const deleteProduct = asyncHandler(async (req, res) => {
  await one(req.db.from('products').delete().eq('id', req.params.id).select('id'), 'Product');
  res.json({ message: 'Product removed' });
});

export const createReview = asyncHandler(async (req, res) => {
  const row = await data(req.db.from('reviews').insert({ ...req.body, product_id: req.params.id })
    .select('id,reviewer_name,rating,comment,created_at').single());
  res.status(201).json({ _id: row.id, name: row.reviewer_name, rating: row.rating, comment: row.comment, createdAt: row.created_at });
});
