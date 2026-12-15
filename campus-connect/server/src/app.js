import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { query } from './db.js';
import { config } from './config.js';
import { errorHandler, notFound, wrap } from './errors.js';
import authRoutes from './routes/auth.js';
import portalRoutes from './routes/portal.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  if (config.isProd) app.set('trust proxy', 1);
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:'],
        scriptSrc: ["'self'"],
      },
    },
  }));
  app.use(express.json({ limit: '50kb' }));
  app.use(cookieParser());

  const api = express.Router();
  api.get('/health', wrap(async (_req, res) => { await query('select 1'); res.json({ ok: true }); }));

  api.post('/newsletter',
    rateLimit({ windowMs: 60 * 60 * 1000, limit: process.env.NODE_ENV === 'test' ? 10_000 : 20 }),
    wrap(async (req, res) => {
      const { email } = z.object({ email: z.string().trim().toLowerCase().email('Enter a valid email').max(254) }).parse(req.body);
      await query('insert into newsletter_subscribers (email) values ($1) on conflict do nothing', [email]);
      res.status(201).json({ ok: true });
    }));

  api.use('/auth', authRoutes);
  api.use('/', portalRoutes);
  api.use(notFound);
  app.use('/api', api);

  // Serve the built React app in production (single-origin deployment)
  const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');
  if (fs.existsSync(dist)) {
    app.use(express.static(dist));
    app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  }

  app.use(errorHandler);
  return app;
}
