import asyncHandler from 'express-async-handler';
import { db } from '../config/db.js';
import { data, profile } from '../utils/data.js';
import { HttpError } from './errorMiddleware.js';

export const protect = asyncHandler(async (req, res, next) => {
  const token = req.get('Authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1];
  if (!token) throw new HttpError(401, 'Sign in to continue');
  req.db = db(token);
  const { data: auth, error } = await req.db.auth.getUser(token);
  if (error?.status >= 500) throw new HttpError(502, 'Authentication service is unavailable');
  if (error || !auth.user) throw new HttpError(401, 'Your session has expired. Sign in again.');
  const row = await data(req.db.from('profiles').select().eq('id', auth.user.id).maybeSingle());
  if (!row) throw new HttpError(403, 'This account has no storefront profile');
  req.token = token;
  req.user = profile(row);
  next();
});

const requireRole = (allowed) => (req, res, next) => {
  if (!allowed(req.user)) return next(new HttpError(403, 'You do not have permission for this action'));
  next();
};

export const admin = requireRole((user) => user?.isAdmin);
export const isSeller = requireRole((user) => user?.isSeller);
export const isSellerOrAdmin = requireRole((user) => user?.isSeller || user?.isAdmin);
