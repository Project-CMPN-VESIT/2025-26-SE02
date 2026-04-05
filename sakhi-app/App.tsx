import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { RootNavigator } from './src/navigation/RootNavigator';
import { initLanguage } from './src/i18n';
import { useAuthStore } from './src/store/authStore';
import { getApp } from '@react-native-firebase/app';
import { getMessaging, onMessage, onNotificationOpenedApp, getInitialNotification } from '@react-native-firebase/messaging';
import { registerForPushNotificationsAsync } from './src/utils/notifications';
import { Alert } from 'react-native';

export default function App() {
  const setLoading = useAuthStore((state) => state.setLoading);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    const prepare = async () => {
      setLoading(true);
      await initLanguage();
      // Simulate checking for stored token
      await new Promise(resolve => setTimeout(resolve, 1000));
      setLoading(false);
    };

    prepare();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      registerForPushNotificationsAsync().catch(err => {
        console.warn('Notification registration failed:', err);
      });
    }
  }, [isAuthenticated]);

  useEffect(() => {
    // Correct Modular Firebase initialization
    const app = getApp();
    const messaging = getMessaging(app);

    // FOREGROUND MESSAGES
    const unsubscribeOnMessage = onMessage(messaging, async remoteMessage => {
      console.log('Foreground Push Notification Received:', remoteMessage);
      Alert.alert(
        remoteMessage.notification?.title || 'Notification',
        remoteMessage.notification?.body || ''
      );
    });

    // BACKGROUND STATE
    const unsubscribeOnNotificationOpenedApp = onNotificationOpenedApp(messaging, remoteMessage => {
      console.log('Notification caused app to open from background state:', remoteMessage.notification);
    });

    // QUIT STATE
    getInitialNotification(messaging).then(remoteMessage => {
      if (remoteMessage) {
        console.log('Notification caused app to open from quit state:', remoteMessage.notification);
      }
    }).catch(err => console.error('getInitialNotification error:', err));

    return () => {
      unsubscribeOnMessage();
      unsubscribeOnNotificationOpenedApp();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <RootNavigator />
    </SafeAreaProvider>
  );
}
