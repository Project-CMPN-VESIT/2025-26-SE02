import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import prisma from '../utils/prisma';
import redis from '../utils/redis';

const JWT_SECRET = process.env.JWT_SECRET || 'your-long-random-secret';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'another-long-random-secret';

// ─── Email transporter ───────────────────────────────────────────────────────

const createTransporter = () => nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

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

    // Store OTP in Redis
    await redis.set(`otp:${email}`, otp, 'EX', ttlSeconds);

    // Always log for testing
    console.log(`[OTP] Email: ${email}  OTP: ${otp}`);

    // Send real email
    try {
      const transporter = createTransporter();
      await transporter.sendMail({
        from: `"Sakhi App — सखी" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Your Sakhi Verification Code / आपका सखी सत्यापन कोड',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 400px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #F5A623;">Sakhi — सखी</h2>
            <p style="color: #333;">Your verification OTP is:</p>
            <h1 style="color: #333; font-size: 40px; letter-spacing: 10px; margin: 20px 0;">${otp}</h1>
            <p style="color: #666;">This code is valid for 5 minutes.</p>
            <p style="color: #666;">यह कोड 5 मिनट के लिए वैध है।</p>
            <hr style="border: 1px solid #eee; margin: 20px 0;" />
            <p style="color: #999; font-size: 12px;">If you did not request this, please ignore this email.</p>
          </div>
        `,
      });
      console.log(`[OTP] Email sent successfully to ${email}`);
    } catch (emailError: any) {
      console.error('[OTP] Email sending failed:', emailError?.message);
      console.log(`[OTP] USE THIS OTP FOR TESTING: ${otp}`);
    }

    res.json({ message: 'OTP sent successfully', expiresIn: ttlSeconds });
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
      JWT_SECRET,
      { expiresIn: '15m' }
    );
    const refreshToken = jwt.sign(
      { userId: user.id, role: user.role },
      JWT_REFRESH_SECRET,
      { expiresIn: '30d' }
    );

    const { pin: _pin, ...userSafe } = user;
    res.status(201).json({ user: userSafe, accessToken, refreshToken });
  } catch (error: any) {
    if (error.code === 'P2002') {
      res.status(400).json({ error: 'User already exists with this email' });
      return;
    }
    console.error('Registration error:', error);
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
    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as {
      userId: string;
      role?: string;
    };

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

// ─── Logout ──────────────────────────────────────────────────────────────────

/**
 * POST /api/v1/auth/logout
 * Body: { refreshToken }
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
      // Non-fatal
    }
  }

  res.json({ message: 'Logged out successfully' });
};