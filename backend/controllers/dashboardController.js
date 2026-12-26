import asyncHandler from 'express-async-handler';
import { data } from '../utils/data.js';

export const getAdminDashboard = asyncHandler(async (req, res) => {
  res.json(await data(req.db.rpc('admin_dashboard')));
});
export const getSellerDashboard = asyncHandler(async (req, res) => {
  res.json(await data(req.db.rpc('seller_dashboard')));
});
