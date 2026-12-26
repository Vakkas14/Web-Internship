import asyncHandler from 'express-async-handler';
import { configured, db } from '../config/db.js';
import { fallbackCategories } from '../utils/fallbackData.js';
import { category, list, one } from '../utils/data.js';
import { HttpError } from '../middleware/errorMiddleware.js';

const values = ({ image, isActive, ...fields }) => ({ ...fields, image_url: image, is_active: isActive });

export const getCategories = asyncHandler(async (req, res) => {
  res.json(configured ? (await list(db().from('categories').select().order('name'))).map(category) : fallbackCategories);
});
export const getCategoryById = asyncHandler(async (req, res) => {
  if (configured && req.params.id.length === 36) {
    return res.json(category(await one(db().from('categories').select().eq('id', req.params.id), 'Category')));
  }
  const row = fallbackCategories.find((item) => item._id === req.params.id);
  if (!row) throw new HttpError(404, 'Category not found');
  res.json(row);
});
export const createCategory = asyncHandler(async (req, res) => {
  res.status(201).json(category(await one(req.db.from('categories').insert(values(req.body)).select(), 'Category')));
});
export const updateCategory = asyncHandler(async (req, res) => {
  const row = Object.keys(req.body).length
    ? req.db.from('categories').update(values(req.body)).eq('id', req.params.id).select()
    : req.db.from('categories').select().eq('id', req.params.id);
  res.json(category(await one(row, 'Category')));
});
export const deleteCategory = asyncHandler(async (req, res) => {
  await one(req.db.from('categories').delete().eq('id', req.params.id).select('id'), 'Category');
  res.json({ message: 'Category removed' });
});
