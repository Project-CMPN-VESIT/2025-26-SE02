// IMPORTANT: import 'dotenv/config' MUST be first so env vars are loaded
// before any other module (Prisma, Redis, Cloudinary) is imported.
import 'dotenv/config';
console.log(`[Auth] JWT_SECRET loaded, length: ${process.env.JWT_SECRET?.length || 0}`);

import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import skillsRoutes from './routes/skills.routes';
import marketplaceRoutes from './routes/marketplace.routes';
import communityRoutes from './routes/community.routes';
import infoRoutes from './routes/info.routes';
import adminRoutes from './routes/admin.routes';
import paymentRoutes from './routes/payment.routes';
import prisma from './utils/prisma';
import redis from './utils/redis';

if (!process.env.CORS_ORIGIN) {
  console.warn('[CORS] WARNING: CORS_ORIGIN not set. Defaulting to *');
}

const app = express();

// ─── Security & Logging ───────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN }));
app.use(morgan('dev'));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Serve locally generated mock placeholder images
app.use('/public', express.static(path.join(__dirname, '../public')));

// ─── Rate Limiting ────────────────────────────────────────────────────────────

// Strict limit for auth endpoints to prevent brute force
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests from this IP. Please try again in 15 minutes.' },
});

// General API limit
const generalLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Rate limit exceeded. Please slow down.' },
});

app.use('/api/v1/auth', authLimiter);
app.use('/api/', generalLimiter);

// Root route
app.get('/', (_req: Request, res: Response) => {
  res.send('<h1>Sakhi App API</h1><p>The backend is running successfully. Access API at <code>/api/v1</code></p>');
});

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/skills', skillsRoutes);
app.use('/api/v1/marketplace', marketplaceRoutes);
app.use('/api/v1/community', communityRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/info', infoRoutes);
app.use('/api/v1/admin', adminRoutes);

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── 404 handler ─────────────────────────────────────────────────────────────
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found' });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
// Must have 4 params to be recognised as an error handler by Express
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[Global Error]', err.stack);
  res.status(500).json({
    error: err.message || 'Internal server error',
  });
});

// ─── Start server ─────────────────────────────────────────────────────────────
const PORT = parseInt(process.env.PORT || '3000', 10);
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Sakhi backend running on http://0.0.0.0:${PORT}`);
});

process.on('SIGTERM', async () => {
  console.log('[Server] SIGTERM received. Shutting down gracefully...');
  await prisma.$disconnect();
  await redis.quit();
  process.exit(0);
});

export default app;
