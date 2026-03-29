import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

const JWT_SECRET = process.env.JWT_SECRET || 'your-long-random-secret';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    role?: string;
  };
}

/**
 * Protect routes — verifies Bearer JWT and attaches decoded payload to req.user
 */
export const protect = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    res.status(401).json({ error: 'Not authorized — no token' });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; role?: string };
    req.user = { userId: decoded.userId, role: decoded.role };
    next();
  } catch {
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
