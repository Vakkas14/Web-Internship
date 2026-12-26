import asyncHandler from 'express-async-handler';
import { data, list, one, order } from '../utils/data.js';

const fields = '*,buyer:profiles(name,email),order_items(*)';

async function details(req, id) {
  const row = await one(req.db.from('orders').select(fields).eq('id', id), 'Order');
  row.can_deliver = req.user.isAdmin || (req.user.isSeller &&
    await data(req.db.rpc('can_deliver_order', { target: id })));
  return order(row);
}

export const addOrderItems = asyncHandler(async (req, res) => {
  const { orderItems, shippingAddress, paymentMethod, checkoutId } = req.body;
  const id = await data(req.db.rpc('place_order', {
    items: orderItems, address: shippingAddress, method: paymentMethod, checkout_id: checkoutId ?? null,
  }));
  res.status(201).json(await details(req, id));
});
export const getOrderById = asyncHandler(async (req, res) => {
  res.json(await details(req, req.params.id));
});
export const updateOrderToPaid = asyncHandler(async (req, res) => {
  await data(req.db.from('orders').update({
    paid_at: new Date().toISOString(), payment_result: { id: 'admin_manual_pay', status: 'COMPLETED' },
  }).eq('id', req.params.id).is('paid_at', null));
  res.json(await details(req, req.params.id));
});
export const updateOrderToDelivered = asyncHandler(async (req, res) => {
  await data(req.db.rpc('deliver_order', { target: req.params.id }));
  res.json(await details(req, req.params.id));
});

function byDate(query) {
  return query.order('created_at', { ascending: false }).order('id');
}

export const getMyOrders = asyncHandler(async (req, res) => {
  res.json((await list(byDate(req.db.from('orders').select(fields).eq('user_id', req.user._id)))).map(order));
});
export const getOrders = asyncHandler(async (req, res) => {
  res.json((await list(byDate(req.db.from('orders').select(fields)))).map(order));
});
export const getSellerOrders = asyncHandler(async (req, res) => {
  const orders = await list(byDate(req.db.from('orders')
    .select(fields + ',seller_items:order_items!inner(id)').eq('seller_items.seller_id', req.user._id)));
  res.json(orders.map(order));
});
