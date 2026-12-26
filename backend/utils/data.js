import { db, mediaBucket } from '../config/db.js';
import { HttpError } from '../middleware/errorMiddleware.js';

const dbErrors = {
  '23503': [409, 'This record is referenced by another record'],
  '23505': [409, 'A record with these details already exists'],
  '23514': [400, 'The value is outside the allowed range'],
  '22P02': [400, 'Invalid data format'],
  '22023': [400, null],
  '42501': [403, 'You do not have access to perform this action'],
  PGRST116: [404, 'Record not found'],
  PT404: [404, null],
  PT409: [409, null],
};

export async function result(query) {
  const response = await query;
  if (response.error) {
    const [status, message] = dbErrors[response.error.code] || [];
    if (!status) throw new Error('Supabase request failed', { cause: response.error });
    throw new HttpError(status, message || response.error.message);
  }
  return response;
}

export async function data(query) {
  return (await result(query)).data;
}

export async function one(query, label) {
  const row = await data(query.maybeSingle());
  if (!row) throw new HttpError(404, label + ' not found');
  return row;
}

export async function list(query) {
  const rows = [];
  const pageSize = 250;
  for (let offset = 0; ; offset += pageSize) {
    const page = await data(query.range(offset, offset + pageSize - 1));
    rows.push(...page);
    if (page.length < pageSize) return rows;
  }
}

export const category = (row) => row && ({
  _id: row.id, name: row.name, description: row.description, image: row.image_url, isActive: row.is_active,
});

export const product = (row) => ({
  _id: row.id, user: row.seller_id, name: row.name, brand: row.brand, category: category(row.category),
  image: row.image_url, modelUrl: row.model_url, description: row.description, price: row.price,
  countInStock: row.count_in_stock, rating: row.rating, numReviews: row.num_reviews, createdAt: row.created_at,
  reviews: row.reviews?.map((review) => ({
    _id: review.id, name: review.reviewer_name, rating: review.rating, comment: review.comment,
    createdAt: review.created_at,
  })) || [],
});

export const profile = (row) => ({
  _id: row.id, name: row.name, email: row.email, isAdmin: row.is_admin,
  isSeller: row.is_seller, seller: row.seller_info?.logo_path ? {
    ...row.seller_info, logo: db().storage.from(mediaBucket).getPublicUrl(row.seller_info.logo_path).data.publicUrl,
  } : row.seller_info, createdAt: row.created_at,
});

export const announcement = (row) => row && ({
  _id: row.id, title: row.title, message: row.message, type: row.type,
  isActive: row.is_active, createdAt: row.created_at,
});

export const order = (row) => ({
  _id: row.id, user: row.buyer ? { _id: row.user_id, ...row.buyer } : { _id: row.user_id, name: 'Customer' },
  shippingAddress: row.shipping_address, paymentMethod: row.payment_method, paymentResult: row.payment_result,
  itemsPrice: row.items_price, taxPrice: row.tax_price, shippingPrice: row.shipping_price, totalPrice: row.total_price,
  paidAt: row.paid_at, isPaid: Boolean(row.paid_at), deliveredAt: row.delivered_at,
  isDelivered: Boolean(row.delivered_at), createdAt: row.created_at, canDeliver: row.can_deliver,
  orderItems: row.order_items.map((item) => ({
    _id: item.id, product: item.product_id, name: item.name, image: item.image_url, qty: item.qty, price: item.price,
  })),
});
