import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import env from './config/env.js';
import healthRoutes from './routes/health.routes.js';
import authRoutes from './routes/auth.routes.js';
import publicRoutes from './routes/public.routes.js';
import adminRoutes from './routes/admin.routes.js';
import Project from './models/Project.js';
import { apiRateLimiter } from './middleware/rateLimiters.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { LOCAL_UPLOADS_DIR } from './services/storage.service.js';

/**
 * Creates and configures the Express application instance.
 */
export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin: env.FRONTEND_URL,
      credentials: true,
    })
  );

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());

  // Serve local uploads in development when STORAGE_DRIVER=local
  if (env.STORAGE_DRIVER === 'local') {
    app.use('/uploads', express.static(LOCAL_UPLOADS_DIR));
  }

  // SEO robots.txt & dynamic sitemap.xml
  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${env.FRONTEND_URL}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', async (_req, res) => {
    const staticPaths = ['/', '/about', '/skills', '/projects', '/education', '/contact'];
    let projectSlugs = [];
    try {
      const published = await Project.find({ publicationStatus: 'published' })
        .select('slug updatedAt')
        .lean();
      projectSlugs = published.map((p) => `/projects/${p.slug}`);
    } catch {
      projectSlugs = [];
    }

    const urls = [...staticPaths, ...projectSlugs]
      .map((p) => `<url><loc>${env.FRONTEND_URL}${p}</loc></url>`)
      .join('');

    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`
    );
  });

  app.use('/api', apiRateLimiter);
  app.use('/api/health', healthRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api', publicRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;
