import { z } from 'zod';
import { HttpError } from './errorMiddleware.js';

const text = (limit) => z.string().trim().min(1).max(limit);
const description = z.string().trim().max(5000);
const image = z.union([z.url({ protocol: /^https?$/ }).max(2048), z.string().regex(/^\/[a-z0-9-]+\.webp$/i)]);
const model = z.union([z.url({ protocol: /^https?$/ }).max(2048), z.string().regex(/^\/[a-z0-9-]+\.glb$/i)])
  .refine((value) => new URL(value, 'http://localhost').pathname.toLowerCase().endsWith('.glb'), 'Use a .glb model URL');
const id = z.uuid();
const email = z.email().max(254).transform((value) => value.toLowerCase());
const password = z.string().min(8).max(72).refine((value) => Buffer.byteLength(value) <= 72, 'Password is too long');
const media = image.nullable();
export const idParams = z.object({ id });
export const productParams = z.object({ id: z.union([id, z.string().regex(/^65000000000000000000000[1-6]$/)]) });
export const categoryParams = z.object({ id: z.union([id, z.string().regex(/^65000000000000000000010[1-3]$/)]) });
export const productQuery = z.object({
  pageNumber: z.preprocess((value) => value === '' ? undefined : value,
    z.string().regex(/^\d{1,6}$/).transform(Number).pipe(z.number().int().min(1)).default(1)),
  keyword: z.string().trim().max(100).default(''),
  seller: id.optional(),
});
export const credentials = z.object({ email, password: z.string().min(1).max(1024) });
export const registration = z.object({ name: text(100), email, password });
export const refresh = z.object({ refreshToken: text(512) });
export const profileUpdate = registration.partial().extend({
  password: z.union([z.literal('').transform(() => undefined), password]).optional(),
});
export const adminUserUpdate = z.object({
  name: text(100), email, isAdmin: z.boolean(), isSeller: z.boolean(),
}).partial();
export const categoryInput = z.object({ name: text(100), description, image: media, isActive: z.boolean() })
  .partial().required({ name: true });
export const productInput = z.object({
  name: text(200), brand: z.string().trim().max(100), category: id.nullable(), image,
  modelUrl: model.nullable(), description, price: z.number().min(0).max(9999999999.99).multipleOf(0.01),
  countInStock: z.number().int().min(0).max(2147483647),
});
export const reviewInput = z.object({ rating: z.number().int().min(1).max(5), comment: text(2000) });
export const announcementInput = z.object({
  title: text(200), message: text(5000), type: z.enum(['sale', 'announcement']), isActive: z.boolean(),
}).partial().required({ title: true, message: true });
export const checkoutInput = z.object({
  checkoutId: id.optional(),
  orderItems: z.array(z.object({ product: id, qty: z.number().int().min(1).max(1000) })).min(1).max(100),
  shippingAddress: z.object({ address: text(200), city: text(200), postalCode: text(200), country: text(200) }),
  paymentMethod: z.literal('PayPal'),
});

export const validate = (schema, source = 'body') => (req, res, next) => {
  const parsed = schema.safeParse(req[source] ?? {});
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return next(new HttpError(400, [issue.path.join('.'), issue.message].filter(Boolean).join(' - ')));
  }
  req[source] = parsed.data;
  next();
};
