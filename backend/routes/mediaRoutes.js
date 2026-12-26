import express from 'express';
import asyncHandler from 'express-async-handler';
import { rateLimit } from 'express-rate-limit';
import { randomUUID } from 'node:crypto';
import { mediaBucket } from '../config/db.js';
import { protect, isSellerOrAdmin } from '../middleware/authMiddleware.js';
import { HttpError } from '../middleware/errorMiddleware.js';
import { data } from '../utils/data.js';

const router = express.Router();
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many upload requests. Please try again later.' },
});
const formats = {
  'image/jpeg': { extension: 'jpg', signature: 'ffd8ff' },
  'image/png': { extension: 'png', signature: '89504e470d0a1a0a' },
  'image/webp': { extension: 'webp', signature: '52494646' },
  'model/gltf-binary': { extension: 'glb', signature: '676c5446' },
};

router.post('/', protect, isSellerOrAdmin, uploadLimiter, express.raw({ type: Object.keys(formats), limit: '20mb', inflate: false }),
  asyncHandler(async (req, res) => {
    const mime = req.get('Content-Type')?.split(';')[0].toLowerCase();
    const format = formats[mime];
    if (!format || !Buffer.isBuffer(req.body) || !req.body.subarray(0, 8).toString('hex').startsWith(format.signature)
      || (mime === 'image/webp' && req.body.toString('ascii', 8, 12) !== 'WEBP')) {
      throw new HttpError(400, 'Upload a JPEG, PNG, WebP, or GLB file');
    }
    const sellerLogo = req.query.purpose === 'seller-logo';
    if (sellerLogo && (!req.user.isSeller || !mime.startsWith('image/'))) {
      throw new HttpError(403, 'A seller account and an image are required to set a seller logo');
    }

    const path = req.user._id + '/' + randomUUID() + '.' + format.extension;
    const storage = req.db.storage.from(mediaBucket);
    const { error } = await storage.upload(path, req.body, { contentType: mime, cacheControl: '31536000' });
    if (error) throw new Error('Media upload failed', { cause: error });
    const { data: { publicUrl } } = storage.getPublicUrl(path);
    if (sellerLogo) {
      await data(req.db.rpc('set_seller_logo', { logo_path: path }));
    }
    res.status(201).json({ url: publicUrl });
  }),
);

export default router;
