import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import Admin from '../models/Admin.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  getCookieOptions,
} from '../middleware/auth.js';
import { logActivity } from '../services/activityLog.service.js';

function issueTokens(admin) {
  const payload = {
    sub: String(admin._id),
    role: admin.role,
    tokenVersion: admin.tokenVersion,
  };

  const accessToken = jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  });

  const refreshToken = jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  });

  return { accessToken, refreshToken };
}

function setAuthCookies(res, { accessToken, refreshToken }) {
  res.cookie(ACCESS_COOKIE_NAME, accessToken, getCookieOptions(15 * 60 * 1000));
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, getCookieOptions(7 * 24 * 60 * 60 * 1000));
}

function clearAuthCookies(res) {
  const opts = getCookieOptions(0);
  res.clearCookie(ACCESS_COOKIE_NAME, { ...opts, maxAge: undefined });
  res.clearCookie(REFRESH_COOKIE_NAME, { ...opts, maxAge: undefined });
}

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email }).select('+passwordHash');

  if (!admin || !(await admin.verifyPassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  const tokens = issueTokens(admin);
  setAuthCookies(res, tokens);

  await logActivity({
    action: 'login',
    entityType: 'Admin',
    entityId: admin._id,
    summary: `Admin signed in (${admin.email})`,
    adminId: admin._id,
  });

  return sendSuccess(res, {
    message: 'Signed in successfully',
    data: {
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        lastLoginAt: admin.lastLoginAt,
      },
    },
  });
});

export const refreshSession = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE_NAME];
  if (!token) {
    throw new ApiError(401, 'Refresh token missing');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);
  } catch {
    clearAuthCookies(res);
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const admin = await Admin.findById(decoded.sub);
  if (!admin || admin.tokenVersion !== decoded.tokenVersion) {
    clearAuthCookies(res);
    throw new ApiError(401, 'Session has been revoked');
  }

  const tokens = issueTokens(admin);
  setAuthCookies(res, tokens);

  return sendSuccess(res, {
    message: 'Session refreshed',
    data: {
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  if (req.admin?._id) {
    await Admin.findByIdAndUpdate(req.admin._id, { $inc: { tokenVersion: 1 } });
    await logActivity({
      action: 'logout',
      entityType: 'Admin',
      entityId: req.admin._id,
      summary: 'Admin signed out',
      adminId: req.admin._id,
    });
  }

  clearAuthCookies(res);
  return sendSuccess(res, { message: 'Signed out successfully' });
});

export const getCurrentAdmin = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    message: 'Authenticated admin retrieved',
    data: {
      admin: {
        id: req.admin._id,
        name: req.admin.name,
        email: req.admin.email,
        role: req.admin.role,
        lastLoginAt: req.admin.lastLoginAt,
      },
    },
  });
});
