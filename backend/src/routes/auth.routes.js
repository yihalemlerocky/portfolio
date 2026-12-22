import { Router } from 'express';
import {
  getCurrentAdmin,
  login,
  logout,
  refreshSession,
} from '../controllers/auth.controller.js';
import { requireAdmin } from '../middleware/auth.js';
import { loginRateLimiter } from '../middleware/rateLimiters.js';
import { validate } from '../middleware/validate.js';
import { loginSchema } from '../validators/auth.validator.js';

const router = Router();

router.post('/login', loginRateLimiter, validate(loginSchema), login);
router.post('/refresh', refreshSession);
router.post('/logout', requireAdmin, logout);
router.get('/me', requireAdmin, getCurrentAdmin);

export default router;
