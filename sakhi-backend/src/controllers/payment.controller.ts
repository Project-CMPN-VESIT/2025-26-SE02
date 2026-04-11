import { Request, Response } from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

// Initialize Razorpay conditionally so the server doesn't crash on boot if keys are missing
let razorpay: any = null;
if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

/**
 * 1. Create Order
 * POST /payments/create-order
 * Body: { amount, items }
 */
export const createOrder = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { amount, items } = req.body;

    if (!userId) { res.status(401).json({ error: 'Unauthorized' }); return; }
    if (!amount || !items || !Array.isArray(items)) {
      res.status(400).json({ error: 'Amount and items are required' });
      return;
    }

    if (!razorpay) {
      res.status(503).json({ error: 'Payment gateway not configured. Please add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env' });
      return;
    }

    // Amount in Razorpay is in paise (₹1 = 100 paise)
    const options = {
      amount: Math.round(amount * 100),
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
    };

    const rzpOrder = await razorpay.orders.create(options);

    // Save PENDING order in our DB
    const order = await prisma.order.create({
      data: {
        userId,
        totalAmount: amount,
        razorpayOrderId: rzpOrder.id,
        status: 'PENDING',
        items: {
          create: items.map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
          })),
        },
      },
    });

    res.status(201).json({
      orderId: order.id,
      razorpayOrderId: rzpOrder.id,
      amount: options.amount,
      currency: options.currency,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error('createOrder error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * 2. Verify Payment (Client-side success callback)
 * POST /payments/verify
 * Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
 */
export const verifyPayment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      res.status(400).json({ error: 'Missing payment details' });
      return;
    }

    const payload = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(payload)
      .digest('hex');

    if (expectedSignature === razorpay_signature) {
      // Update order status to PROCESSING/PAID
      await prisma.order.update({
        where: { razorpayOrderId: razorpay_order_id },
        data: { status: 'PROCESSING' },
      });
      res.json({ success: true, message: 'Payment verified' });
    } else {
      res.status(400).json({ success: false, message: 'Invalid signature' });
    }
  } catch (error) {
    console.error('verifyPayment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
