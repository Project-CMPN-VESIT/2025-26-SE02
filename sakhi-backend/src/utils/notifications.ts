import * as admin from 'firebase-admin';
import prisma from './prisma';

/**
 * Sends an FCM push notification to a user by their userId.
 * Looks up the user's stored FCM token and sends the notification.
 * Failures are non-blocking — caller does not need to handle errors.
 */
export const sendPushNotification = async (
  userId: string,
  title: string,
  body: string,
  data: Record<string, string> = {}
): Promise<void> => {
  try {
    if (!admin.apps.length) return;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { fcmToken: true },
    });

    if (!user?.fcmToken) return;

    await admin.messaging().send({
      token: user.fcmToken,
      notification: { title, body },
      data,
    });
  } catch (err) {
    // Non-fatal — log but never throw
    console.warn(`[FCM] Failed to notify user ${userId}:`, err);
  }
};
