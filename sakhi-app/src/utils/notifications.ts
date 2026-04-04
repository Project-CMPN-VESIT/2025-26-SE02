import { Platform, PermissionsAndroid } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import { saveFcmToken } from '../services/user.service';

export async function registerForPushNotificationsAsync() {
  let token;

  try {
    // 1. Request Permission (Android 13+)
    if (Platform.OS === 'android' && Platform.Version >= 33) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        console.log('Permission to post notifications was denied');
        return;
      }
    }

    // 2. Request FCM Permission (iOS/Web/Android)
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      // 3. Get the FCM Token
      token = await messaging().getToken();
      console.log('[Notification] Native FCM Token:', token);

      // 4. Send token to backend
      if (token) {
        await saveFcmToken(token);
      }
    } else {
      console.log('Failed to get push token: Permission not enabled');
    }
  } catch (err) {
    console.error('Failed to get or save push token:', err);
  }

  return token;
}
