import express from 'express';
import asyncHandler from 'express-async-handler';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { configured, db } from '../config/db.js';
import { HttpError } from '../middleware/errorMiddleware.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();
const subscribeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many subscription attempts. Please try again later.' },
});

const subscribeInput = z.object({
  email: z.email().max(254).transform((value) => value.toLowerCase()),
});

router.post(
  '/',
  subscribeLimiter,
  validate(subscribeInput),
  asyncHandler(async (req, res) => {
    if (!configured) {
      throw new HttpError(503, 'Connect Supabase to subscribe to the newsletter');
    }
    const { error } = await db().from('newsletter_subscribers').insert({ email: req.body.email });
    if (error) {
      if (error.code === '23505') {
        return res.status(200).json({ message: 'You are already subscribed!' });
      }
      throw new Error('Could not subscribe to newsletter', { cause: error });
    }
    res.status(201).json({ message: 'Subscribed! Thanks for joining.' });
  }),
);

export default router;
