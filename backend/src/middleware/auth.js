import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import Admin from '../models/Admin.js';
import { ApiError } from '../utils/ApiError.js';

export const ACCESS_COOKIE_NAME = 'portfolio_access_token';
export const REFRESH_COOKIE_NAME = 'portfolio_refresh_token';

/**
 * Returns secure HTTP-only cookie options based on NODE_ENV.
 */
export function getCookieOptions(maxAgeMs) {
  const isProd = env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
    maxAge: maxAgeMs,
  };
}

/**
 * Middleware that authenticates the administrator via HTTP-only JWT cookie.
 */
export async function requireAdmin(req, _res, next) {
  try {
    const token = req.cookies?.[ACCESS_COOKIE_NAME];
    if (!token) {
      return next(new ApiError(401, 'Authentication required'));
    }

    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
    const admin = await Admin.findById(decoded.sub).lean();

    if (!admin || admin.tokenVersion !== decoded.tokenVersion || admin.role !== 'admin') {
      return next(new ApiError(401, 'Invalid or expired session'));
    }

    req.admin = admin;
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'Session expired'));
    }
    return next(new ApiError(401, 'Authentication failed'));
  }
}
