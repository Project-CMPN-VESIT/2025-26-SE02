import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { RootNavigator } from './src/navigation/RootNavigator';
import { initLanguage } from './src/i18n';
import { useAuthStore } from './src/store/authStore';
import Toast from 'react-native-toast-message';
import { setupNotificationHandler, registerForPushNotificationsAsync } from './src/utils/notifications';

export default function App() {
  const initialize = useAuthStore((state) => state.initialize);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    const prepare = async () => {
      await initLanguage();
      await initialize();
    };

    prepare();
    setupNotificationHandler();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      registerForPushNotificationsAsync();
    }
  }, [isAuthenticated]);

  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <RootNavigator />
      <Toast />
    </SafeAreaProvider>
  );
}
