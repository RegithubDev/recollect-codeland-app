/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useEffect } from 'react';
import { StatusBar, StyleSheet, useColorScheme, View } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';

import notifee, { AndroidImportance } from '@notifee/react-native';

import AppNavigator from './src/navigation/AppNavigator';
import { setCustomFont } from './src/theme/GlobalFont';
import {
  requestNotificationPermission,
  getAndStoreFcmToken,
  listenTokenRefresh,
  listenForegroundNotifications,
} from './src/utils/fcm';
import { AuthProvider } from './src/context/AuthContext';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  useEffect(() => {
  return notifee.onForegroundEvent(({ type, detail }) => {
    console.log(
      '[NOTIFEE FOREGROUND EVENT]',
      JSON.stringify(detail, null, 2)
    );
  });
}, []);


  /**
   * 🔔 NOTIFICATION SETUP (RUN ONCE)
   */
  useEffect(() => {
    let unsubscribeForeground: (() => void) | undefined;
    let unsubscribeToken: (() => void) | undefined;

    (async () => {
      // ✅ Create Android notification channel
      await notifee.createChannel({
        id: 'default',
        name: 'Default Notifications',
        importance: AndroidImportance.HIGH,
      });

      // ✅ Request permission + get token
      const granted = await requestNotificationPermission();
      if (granted) {
        await getAndStoreFcmToken();
      }

      // ✅ Register listeners
      unsubscribeForeground = listenForegroundNotifications();
      unsubscribeToken = listenTokenRefresh();
    })();

    return () => {
      unsubscribeForeground?.();
      unsubscribeToken?.();
    };
  }, []);

  /**
   * 🎨 FONT SETUP
   */
  useEffect(() => {
    setCustomFont();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

      <AuthProvider>
        <NavigationContainer>
          <AppContent />
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

function AppContent() {
  useSafeAreaInsets(); // keeps safe-area context active

  return (
    <View style={styles.container}>
      <AppNavigator />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
