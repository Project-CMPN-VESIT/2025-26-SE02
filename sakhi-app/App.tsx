import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { RootNavigator } from './src/navigation/RootNavigator';
import { initLanguage } from './src/i18n';
import { useAuthStore } from './src/store/authStore';

export default function App() {
  const setLoading = useAuthStore((state) => state.setLoading);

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

  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <RootNavigator />
    </SafeAreaProvider>
  );
}
