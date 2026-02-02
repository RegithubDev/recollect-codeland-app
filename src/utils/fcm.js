import AsyncStorage from '@react-native-async-storage/async-storage';
import notifee from '@notifee/react-native';
import messaging from '@react-native-firebase/messaging';
import { PermissionsAndroid, Platform } from 'react-native';
import DeviceInfo from 'react-native-device-info';

const FCM_TOKEN_KEY = 'fcmToken';

/**
 *  REQUEST NOTIFICATION PERMISSION
 */
export const requestNotificationPermission = async () => {
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  }

  const authStatus = await messaging().requestPermission();
  return (
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL
  );
};

/**
 * 🔑 GET + STORE FCM TOKEN
 */
export const getAndStoreFcmToken = async () => {
  const existing = await AsyncStorage.getItem(FCM_TOKEN_KEY);
  if (existing) return existing;

  const token = await messaging().getToken();
  if (token) {
    await AsyncStorage.setItem(FCM_TOKEN_KEY, token);
  }
  return token;
};

/**
 * 🔄 TOKEN REFRESH
 */
// export const listenTokenRefresh = () => {
//   return messaging().onTokenRefresh(async token => {
//     await AsyncStorage.setItem(FCM_TOKEN_KEY, token);
//   });
// };

export const listenTokenRefresh = () => {
  return messaging().onTokenRefresh(async (newToken) => {
    try {
      console.log('🔄 [FCM TOKEN REFRESHED]:', newToken);

      // 1️⃣ Save locally
      await AsyncStorage.setItem(FCM_TOKEN_KEY, newToken);

      // 2️⃣ Check login session
      const userToken = await AsyncStorage.getItem('userToken'); // same as verifyOTP
      if (!userToken) {
        console.log('⚠️ User not logged in, skipping push token register');
        return;
      }

      // 3️⃣ Device info
      const deviceId = await DeviceInfo.getUniqueId();
      const platform = Platform.OS;

      const payload = {
        fcmToken: newToken,
        deviceId,
        platform,
      };

      console.log('📤 [PUSH TOKEN AUTO-REGISTER PAYLOAD]', payload);

      // 4️⃣ Register to backend
      await registerPushToken(payload);

      console.log('✅ Push token refreshed & registered successfully');
    } catch (error) {
      console.log('❌ Push token refresh register failed:', error);
    }
  });
};


/**
 * 📩 FOREGROUND NOTIFICATIONS
 */
export const listenForegroundNotifications = () => {
  return messaging().onMessage(async remoteMessage => {
    console.log(
      '🟢 [FCM FOREGROUND FULL PAYLOAD]',
      JSON.stringify(remoteMessage, null, 2)
    );

    // Manually show banner (REQUIRED)
    await notifee.displayNotification({
      title:
        remoteMessage.notification?.title ??
        remoteMessage.data?.title ??
        'Notification',
      body:
        remoteMessage.notification?.body ??
        remoteMessage.data?.body ??
        '',
      android: {
        channelId: 'default',
        pressAction: { id: 'default' },
      },
    });
  });
};


 export const getFcmTokenSafely = async () => {
  let token = await AsyncStorage.getItem('fcmToken');

  if (!token) {
    token = await messaging().getToken();
    if (token) {
      await AsyncStorage.setItem('fcmToken', token);
    }
  }

  return token;
};

