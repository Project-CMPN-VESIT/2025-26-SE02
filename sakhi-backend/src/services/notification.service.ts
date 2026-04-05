import * as admin from 'firebase-admin';
import path from 'path';
import prisma from '../utils/prisma';

// Initialize Firebase Admin SDK
try {
  const serviceAccount = require(path.join(process.cwd(), 'firebase-service-account.json'));

  if (admin.apps.length === 0) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    console.log('[Notification] Firebase Admin initialized successfully.');
  }
} catch (error) {
  console.error('[Notification] Error initializing Firebase Admin. Did you add firebase-service-account.json?');
}

/**
 * Sends a push notification to a specific user via FCM.
 * @param userId - ID of the user to notify
 * @param title - Notification title
 * @param body - Notification message body
 * @param data - Optional data payload (key-value pairs)
 */
export const sendPushNotification = async (
  userId: string,
  title: string,
  body: string,
  data?: Record<string, string>
) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { fcmToken: true }
    });

    if (!user || !user.fcmToken) {
      console.log(`[Notification] User ${userId} has no FCM token. Skipping.`);
      return;
    }

    // Prepare message
    const message: admin.messaging.Message = {
      token: user.fcmToken,
      notification: {
        title,
        body,
      },
      data: data || {},
      android: {
        priority: 'high',
        notification: {
          channelId: 'default',
        },
      },
    };

    // Send the message
    const response = await admin.messaging().send(message);
    console.log(`[Notification] Successfully sent message to ${userId}:`, response);
    return response;
  } catch (error: any) {
    if (error.code === 'messaging/registration-token-not-registered') {
      console.warn(`[Notification] Token for user ${userId} is invalid. Clearing token.`);
      await prisma.user.update({
        where: { id: userId },
        data: { fcmToken: null }
      });
    } else {
      console.error(`[Notification] Error sending message to ${userId}:`, error);
    }
  }
};
