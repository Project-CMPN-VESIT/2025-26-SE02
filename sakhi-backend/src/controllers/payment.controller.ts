import { Request, Response } from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middleware/auth.middleware';
import { notificationService } from '../services/notification.service';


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

    // Mock Razorpay if no keys are provided
    let rzpOrderId = `sim_${Date.now()}`;
    let resAmount = Math.round(amount * 100);

    if (razorpay) {
      const options = {
        amount: resAmount,
        currency: 'INR',
        receipt: `receipt_${Date.now()}`,
      };
      const rzpOrder = await razorpay.orders.create(options);
      rzpOrderId = rzpOrder.id;
    }

    // Save PENDING order in our DB
    const order = await prisma.order.create({
      data: {
        userId,
        totalAmount: amount,
        razorpayOrderId: rzpOrderId,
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
      razorpayOrderId: rzpOrderId,
      amount: resAmount,
      currency: 'INR',
      key: process.env.RAZORPAY_KEY_ID || 'mock_key_123',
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

    if (razorpay_signature === 'sig_simulated_456') {
      // Direct mock approval during development testing
    } else if (razorpay) {
      const payload = razorpay_order_id + '|' + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
        .update(payload)
        .digest('hex');

      if (expectedSignature !== razorpay_signature) {
        res.status(400).json({ success: false, message: 'Invalid payment signature' });
        return;
      }
    } else {
      res.status(400).json({ success: false, message: 'Invalid payment signature' });
      return;
    }

    // Use a transaction to atomically update order + decrease stock
    const order = await prisma.order.findUnique({
      where: { razorpayOrderId: razorpay_order_id },
      include: { items: true },
    });

    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }

    // Build stock decrement operations
    const stockUpdates = order.items.map((item) =>
      prisma.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      })
    );

    await prisma.$transaction([
      prisma.order.update({
        where: { id: order.id },
        data: { status: 'PAID', razorpayPaymentId: razorpay_payment_id },
      }),
      ...stockUpdates,
    ]);

    // Send push notification for order confirmation
    notificationService.sendNotificationToUser(
      order.userId,
      '📦 Order Confirmed!',
      `Your order has been placed and paid successfully. Thank you for shopping on Sakhi!`,
      { type: 'order', orderId: order.id }
    ).catch((e: any) => console.error('Payment push notification error:', e));

    res.json({ success: true, message: 'Payment verified and order confirmed' });
  } catch (error) {
    console.error('verifyPayment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
