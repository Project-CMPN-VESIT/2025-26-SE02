import admin from './src/utils/firebase';
import prisma from './src/utils/prisma';
import { sendPushNotification } from './src/services/notification.service';

async function testPush() {
  const users = await prisma.user.findMany({ where: { fcmToken: { not: null } } });
  
  if (users.length === 0) {
    console.log("No users with FCM tokens found in DB! Please open your app on a physical device to register your token first.");
    process.exit(0);
  }
  
  const targetUser = users[0];
  console.log(`Sending test push to User ID: ${targetUser.id}`);
  
  await sendPushNotification(targetUser.id, "FCM Test Successful! 🚀", "Your push notification pipeline is working perfectly!");
  console.log("Notification event fired!");
  process.exit(0);
}

testPush();
