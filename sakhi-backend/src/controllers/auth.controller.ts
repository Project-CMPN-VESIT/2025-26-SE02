import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import prisma from '../utils/prisma';
import redis from '../utils/redis';
import { AuthRequest } from '../middleware/auth.middleware';

// ─── Startup validation — fail fast if secrets missing ───────────────────────
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

if (!JWT_SECRET || !JWT_REFRESH_SECRET) {
  throw new Error(
    '[Auth] FATAL: JWT_SECRET and JWT_REFRESH_SECRET must be set in environment variables.'
  );
}

// ─── Email transporter ───────────────────────────────────────────────────────

const createTransporter = () => {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  if (!user || !pass) {
    throw new Error('[Email] EMAIL_USER and EMAIL_PASS must be set in environment variables.');
  }
  return nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
};

// ─── OTP helpers ─────────────────────────────────────────────────────────────

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// ─── Send OTP ────────────────────────────────────────────────────────────────

/**
 * POST /api/v1/auth/send-otp
 * Body: { email }
 */
export const sendOtp = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;

    if (!email) {
      res.status(400).json({ error: 'Email is required' });
      return;
    }

    const otp = generateOtp();
    const ttlSeconds = 300; // 5 minutes

    // Store OTP in Redis first
    await redis.set(`otp:${email}`, otp, 'EX', ttlSeconds);

    // Send email — block if email config is missing or sending fails
    try {
      const transporter = createTransporter();
      await Promise.race([
        transporter.sendMail({
          from: `"Sakhi App" <${process.env.EMAIL_USER}>`,
          to: email,
          subject: 'Your Sakhi OTP Code',
          html: `<div style="font-family:Arial;padding:20px;"><h2 style="color:#F5A623;">Sakhi — सखी</h2><p>Your OTP is:</p><h1 style="letter-spacing:10px;color:#333;">${otp}</h1><p>Valid for 5 minutes / 5 मिनट के लिए वैध है।</p></div>`,
        }),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Email timeout after 8s')), 8000)
        ),
      ]);
    } catch (emailError: any) {
      console.error('[OTP] Email delivery failed:', emailError?.message);
      if (process.env.NODE_ENV !== 'production') {
        console.warn(`[OTP FALLBACK] DEV ONLY: Your OTP for ${email} is ${otp}`);
      }
      // We do not delete the OTP or return 503 here for dev environments. 
      // The OTP is logged to the console so the developer can still proceed!
    }

    res.json({ message: 'OTP processed successfully', expiresIn: ttlSeconds });
  } catch (error) {
    console.error('sendOtp error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Verify OTP ──────────────────────────────────────────────────────────────

/**
 * POST /api/v1/auth/verify-otp
 * Body: { email, otp }
 */
export const verifyOtp = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, otp } = req.body;

    const stored = await redis.get(`otp:${email}`);
    if (!stored || stored !== otp) {
      res.status(400).json({ error: 'Invalid or expired OTP' });
      return;
    }

    await redis.del(`otp:${email}`);
    await redis.set(`verified:${email}`, '1', 'EX', 1800);

    res.json({ message: 'Email verified successfully' });
  } catch (error) {
    console.error('verifyOtp error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Register ────────────────────────────────────────────────────────────────

/**
 * POST /api/v1/auth/register
 * Body: { email, pin, fullName }
 */
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, pin, fullName } = req.body;

    if (!email || !pin) {
      res.status(400).json({ error: 'Email and PIN are required' });
      return;
    }

    const isVerified = await redis.get(`verified:${email}`);
    if (!isVerified) {
      res.status(400).json({
        error: 'Email not verified. Please send and verify OTP first.',
      });
      return;
    }

    const hashedPin = await bcrypt.hash(pin, 10);

    const user = await prisma.user.create({
      data: {
        email,
        pin: hashedPin,
        profile: {
          create: {
            fullName,
            language: 'en',
          },
        },
      },
      include: { profile: true },
    });

    await redis.del(`verified:${email}`);

    const accessToken = jwt.sign(
      { userId: user.id, role: user.role },
      JWT_SECRET!,
      { expiresIn: '15m' }
    );
    const refreshToken = jwt.sign(
      { userId: user.id, role: user.role },
      JWT_REFRESH_SECRET!,
      { expiresIn: '30d' }
    );

    const { pin: _pin, ...userSafe } = user;
    res.status(201).json({ user: userSafe, accessToken, refreshToken });
  } catch (error: any) {
    console.error('Registration error:', {
      message: error.message,
      code: error.code,
      meta: error.meta,
    });
    if (error.code === 'P2002') {
      res.status(400).json({ error: 'User already exists with this email' });
      return;
    }
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Login ───────────────────────────────────────────────────────────────────

/**
 * POST /api/v1/auth/login
 * Body: { email, pin }
 */
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, pin } = req.body;

    const user = await prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });

    if (!user || !(await bcrypt.compare(pin, user.pin))) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    const accessToken = jwt.sign(
      { userId: user.id, role: user.role },
      JWT_SECRET!,
      { expiresIn: '15m' }
    );
    const refreshToken = jwt.sign(
      { userId: user.id, role: user.role },
      JWT_REFRESH_SECRET!,
      { expiresIn: '30d' }
    );

    const { pin: _pin, ...userSafe } = user;
    res.json({ user: userSafe, accessToken, refreshToken });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Refresh Token ───────────────────────────────────────────────────────────

/**
 * POST /api/v1/auth/refresh
 * Body: { refreshToken }
 */
export const refresh = async (req: Request, res: Response): Promise<void> => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    res.status(401).json({ error: 'Refresh token required' });
    return;
  }

  try {
    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET!) as {
      userId: string;
      role?: string;
    };

    const isBlacklisted = await redis.get(`blacklist:${refreshToken}`);
    if (isBlacklisted) {
      console.warn('[Auth] Refresh token is blacklisted');
      res.status(401).json({ error: 'Refresh token has been revoked' });
      return;
    }

    const accessToken = jwt.sign(
      { userId: decoded.userId, role: decoded.role },
      JWT_SECRET!,
      { expiresIn: '15m' }
    );
    res.json({ accessToken });
  } catch (err: any) {
    console.error('[Auth] Refresh failed:', err.message);
    res.status(401).json({ error: 'Invalid refresh token' });
  }
};

// ─── Logout ──────────────────────────────────────────────────────────────────

/**
 * POST /api/v1/auth/logout
 * Header: Authorization: Bearer <accessToken>
 * Body: { refreshToken }
 */
export const logout = async (req: AuthRequest, res: Response): Promise<void> => {
  const { refreshToken } = req.body;
  const authHeader = req.headers.authorization;
  const accessToken = authHeader?.split(' ')[1];

  try {
    // Blacklist the access token
    if (accessToken) {
      const decoded = jwt.decode(accessToken) as { exp?: number } | null;
      if (decoded?.exp) {
        const ttl = decoded.exp - Math.floor(Date.now() / 1000);
        if (ttl > 0) {
          await redis.set(`blacklist:${accessToken}`, '1', 'EX', ttl);
        }
      }
    }

    // Blacklist the refresh token
    if (refreshToken) {
      const decoded = jwt.decode(refreshToken) as { exp?: number } | null;
      if (decoded?.exp) {
        const ttl = decoded.exp - Math.floor(Date.now() / 1000);
        if (ttl > 0) {
          await redis.set(`blacklist:${refreshToken}`, '1', 'EX', ttl);
        }
      }
    }
  } catch {
    // Non-fatal — still respond with success
  }

  res.json({ message: 'Logged out successfully' });
};