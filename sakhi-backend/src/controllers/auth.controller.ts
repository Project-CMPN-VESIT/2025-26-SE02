import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import axios from 'axios';
import prisma from '../utils/prisma';
import redis from '../utils/redis';

const JWT_SECRET = process.env.JWT_SECRET || 'your-long-random-secret';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'another-long-random-secret';

// ─── OTP helpers ────────────────────────────────────────────────────────────

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * POST /api/v1/auth/send-otp
 * Body: { phoneNumber }
 */
export const sendOtp = async (req: Request, res: Response): Promise<void> => {
  try {
    const { phoneNumber } = req.body;
    const otp = generateOtp();
    const ttlSeconds = 300; // 5 minutes

    // Store OTP in Redis: key = otp:<phoneNumber>
    await redis.set(`otp:${phoneNumber}`, otp, 'EX', ttlSeconds);

    // Always log the OTP to console as a manual-testing fallback
    console.log(`[OTP] Phone: ${phoneNumber}  OTP: ${otp}`);

    // Try to send a real SMS via Fast2SMS (fails gracefully)
    try {
      const fast2smsApiKey = process.env.FAST2SMS_API_KEY;
      if (fast2smsApiKey) {
        // Strip country code if present (Fast2SMS expects 10-digit number, no +91)
        const digitsOnly = phoneNumber.replace(/^\+?91/, '').replace(/\D/g, '');

        await axios.post(
          'https://www.fast2sms.com/dev/bulkV2',
          {
            route: 'otp',
            variables_values: otp,
            numbers: digitsOnly,
          },
          {
            headers: {
              authorization: fast2smsApiKey,
              'Content-Type': 'application/json',
            },
          }
        );
        console.log(`[OTP] SMS sent via Fast2SMS to ${digitsOnly}`);
      } else {
        console.warn('[OTP] FAST2SMS_API_KEY not set — skipping SMS, use console OTP above for testing');
      }
    } catch (smsError: any) {
      // Non-fatal: OTP is already in Redis, just log and proceed
      console.error('[OTP] Fast2SMS delivery failed:', smsError?.response?.data || smsError?.message);
      console.log(`[OTP] Fallback — use this OTP for testing: ${otp}`);
    }

    res.json({ message: 'OTP sent successfully', expiresIn: ttlSeconds });
  } catch (error) {
    console.error('sendOtp error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * POST /api/v1/auth/verify-otp
 * Body: { phoneNumber, otp }
 */
export const verifyOtp = async (req: Request, res: Response): Promise<void> => {
  try {
    const { phoneNumber, otp } = req.body;

    const stored = await redis.get(`otp:${phoneNumber}`);
    if (!stored || stored !== otp) {
      res.status(400).json({ error: 'Invalid or expired OTP' });
      return;
    }

    // Delete OTP and mark phone as verified (30 min window to complete registration)
    await redis.del(`otp:${phoneNumber}`);
    await redis.set(`verified:${phoneNumber}`, '1', 'EX', 1800);

    res.json({ message: 'Phone verified successfully' });
  } catch (error) {
    console.error('verifyOtp error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// ─── Auth ────────────────────────────────────────────────────────────────────

/**
 * POST /api/v1/auth/register
 * Body: { phoneNumber, pin, fullName }
 * Requires OTP verification first (verified:<phoneNumber> key in Redis)
 */
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { phoneNumber, pin, fullName } = req.body;

    if (!phoneNumber || !pin) {
      res.status(400).json({ error: 'Phone number and PIN are required' });
      return;
    }

    // Check OTP verification
    const isVerified = await redis.get(`verified:${phoneNumber}`);
    if (!isVerified) {
      res.status(400).json({
        error: 'Phone number not verified. Please send and verify OTP first.',
      });
      return;
    }

    const hashedPin = await bcrypt.hash(pin, 10);

    const user = await prisma.user.create({
      data: {
        phoneNumber,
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

    // Clean up the verification key
    await redis.del(`verified:${phoneNumber}`);

    const accessToken = jwt.sign(
      { userId: user.id, role: user.role },
      JWT_SECRET,
      { expiresIn: '15m' }
    );
    const refreshToken = jwt.sign(
      { userId: user.id, role: user.role },
      JWT_REFRESH_SECRET,
      { expiresIn: '30d' }
    );

    // Don't return the hashed PIN
    const { pin: _pin, ...userSafe } = user;
    res.status(201).json({ user: userSafe, accessToken, refreshToken });
  } catch (error: any) {
    if (error.code === 'P2002') {
      res.status(400).json({ error: 'User already exists' });
      return;
    }
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * POST /api/v1/auth/login
 * Body: { phoneNumber, pin }
 */
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { phoneNumber, pin } = req.body;

    const user = await prisma.user.findUnique({
      where: { phoneNumber },
      include: { profile: true },
    });

    if (!user || !(await bcrypt.compare(pin, user.pin))) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    const accessToken = jwt.sign(
      { userId: user.id, role: user.role },
      JWT_SECRET,
      { expiresIn: '15m' }
    );
    const refreshToken = jwt.sign(
      { userId: user.id, role: user.role },
      JWT_REFRESH_SECRET,
      { expiresIn: '30d' }
    );

    const { pin: _pin, ...userSafe } = user;
    res.json({ user: userSafe, accessToken, refreshToken });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * POST /api/v1/auth/refresh
 * Body: { refreshToken }
 * Checks Redis blacklist before issuing a new access token.
 */
export const refresh = async (req: Request, res: Response): Promise<void> => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    res.status(401).json({ error: 'Refresh token required' });
    return;
  }

  try {
    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as {
      userId: string;
      role?: string;
    };

    // Check if token is blacklisted
    const isBlacklisted = await redis.get(`blacklist:${refreshToken}`);
    if (isBlacklisted) {
      res.status(401).json({ error: 'Refresh token has been revoked' });
      return;
    }

    const accessToken = jwt.sign(
      { userId: decoded.userId, role: decoded.role },
      JWT_SECRET,
      { expiresIn: '15m' }
    );
    res.json({ accessToken });
  } catch {
    res.status(401).json({ error: 'Invalid refresh token' });
  }
};

/**
 * POST /api/v1/auth/logout
 * Body: { refreshToken }
 * Blacklists the refresh token in Redis so it cannot be reused.
 */
export const logout = async (req: Request, res: Response): Promise<void> => {
  const { refreshToken } = req.body;

  if (refreshToken) {
    try {
      const decoded = jwt.decode(refreshToken) as { exp?: number } | null;
      if (decoded?.exp) {
        const ttl = decoded.exp - Math.floor(Date.now() / 1000);
        if (ttl > 0) {
          await redis.set(`blacklist:${refreshToken}`, '1', 'EX', ttl);
        }
      }
    } catch {
      // Non-fatal — still respond with success
    }
  }

  res.json({ message: 'Logged out successfully' });
};
