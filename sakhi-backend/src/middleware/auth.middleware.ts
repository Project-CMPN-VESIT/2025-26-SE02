import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import redis from '../utils/redis';

// ─── Startup validation ───────────────────────────────────────────────────────
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error('[AuthMiddleware] FATAL: JWT_SECRET must be set in environment variables.');
}

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    role?: string;
  };
}

/**
 * Protect routes — verifies Bearer JWT, checks token blacklist, attaches decoded payload to req.user
 */
export const protect = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    res.status(401).json({ error: 'Not authorized — no token' });
    return;
  }

  try {
    // Check if token is blacklisted (logged out)
    let isBlacklisted = null;
    try {
      isBlacklisted = await redis.get(`blacklist:${token}`);
    } catch (redisErr: any) {
      console.error('[Auth] Redis check failed, skipping blacklist:', redisErr.message);
    }
    
    if (isBlacklisted) {
      console.warn('[Auth] Token is blacklisted');
      res.status(401).json({ error: 'Token has been revoked. Please log in again.' });
      return;
    }

    const decoded = jwt.verify(token, JWT_SECRET!) as { userId: string; role?: string };
    req.user = { userId: decoded.userId, role: decoded.role };
    next();
  } catch (err: any) {
    console.error('[Auth] JWT Verification failed:', err.message);
    res.status(401).json({ error: 'Token invalid or expired' });
  }
};

/**
 * Authorize by role — use after protect middleware
 * e.g. router.delete('/admin/...', protect, authorizeRole(['ADMIN']), handler)
 */
export const authorizeRole = (roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !req.user.role || !roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Forbidden — insufficient permissions' });
      return;
    }
    next();
  };
};
