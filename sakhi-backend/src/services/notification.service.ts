import admin from '../utils/firebase';
import prisma from '../utils/prisma';

export const sendNotificationToUser = async (userId: string, title: string, body: string, data?: any) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { fcmToken: true },
    });

    if (!user?.fcmToken) {
      console.log(`[Notification] No token found for user ${userId}`);
      return;
    }

    const message = {
      notification: { title, body },
      data: data || {},
      token: user.fcmToken,
    };

    const response = await admin.messaging().send(message);
    console.log(`[Notification] Successfully sent to user ${userId}:`, response);
    return response;
  } catch (error) {
    console.error(`[Notification] Error sending to user ${userId}:`, error);
  }
};

export const notificationService = {
  sendNotificationToUser,
};
