import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import { configured } from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import productRoutes from './routes/productRoutes.js';
import userRoutes from './routes/userRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import announcementRoutes from './routes/announcementRoutes.js';
import mediaRoutes from './routes/mediaRoutes.js';
import newsletterRoutes from './routes/newsletterRoutes.js';

const app = express();
app.set('trust proxy', 1);
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
if (process.env.FRONTEND_ORIGIN) {
  const allowedOrigins = process.env.FRONTEND_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean);
  app.use(cors({ origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins }));
}
app.use(express.json({ limit: '100kb', inflate: false }));

app.get('/', (req, res) => res.send('API is running...'));
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    supabaseConfigured: configured,
    uptime: Math.floor(process.uptime()),
  });
});
app.use('/api/products', productRoutes);
app.use('/api/users', userRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5000;
app.listen(port, () => console.log('API listening on port ' + port));
