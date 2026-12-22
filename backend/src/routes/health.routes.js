import { Router } from 'express';
import env from '../config/env.js';
import { getDatabaseStatus } from '../config/database.js';
import { sendSuccess } from '../utils/ApiResponse.js';

const router = Router();

/**
 * GET /api/health
 * Returns backend server health, environment mode, and MongoDB connection state.
 */
router.get('/', (_req, res) => {
  const db = getDatabaseStatus();

  return sendSuccess(res, {
    statusCode: 200,
    message: 'API service is running',
    data: {
      service: 'developer-portfolio-api',
      status: 'ok',
      environment: env.NODE_ENV,
      uptimeSeconds: Math.round(process.uptime()),
      storageDriver: env.STORAGE_DRIVER,
      database: db,
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
