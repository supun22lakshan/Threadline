import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import productRoutes from './routes/productRoutes';
import authRoutes from './routes/authRoutes';
import loyaltyRoutes from './routes/loyaltyRoutes';
import customArtworkRoutes from './routes/customArtworkRoutes';
import tryOnRoutes from './routes/tryOnRoutes';
import checkoutRoutes from './routes/checkoutRoutes';

const app = express();

app.disable('x-powered-by');
app.use(cors({
  origin: env.clientUrls,
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'ThreadLine API',
    environment: env.nodeEnv,
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/loyalty', loyaltyRoutes);
app.use('/api/custom-artwork', customArtworkRoutes);
app.use('/api/try-on', tryOnRoutes);
app.use('/api/checkout', checkoutRoutes);

// Payment integration is intentionally unavailable until merchant setup is completed.
app.use('/api/payments', (_req, res) => {
  res.status(503).json({ message: 'Payments are temporarily unavailable.' });
});

app.use((_req, res) => {
  res.status(404).json({ message: 'API route not found' });
});

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled API error:', error);
  res.status(500).json({ message: 'Internal server error' });
});

export default app;
