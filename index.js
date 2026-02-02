/**
 * @format
 */

import { AppRegistry } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import notifee, {
  EventType,
  AndroidImportance,
} from '@notifee/react-native';

import App from './App';
import { name as appName } from './app.json';

/**
 * 🔔 FCM BACKGROUND HANDLER (DATA-ONLY)
 */
messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log(
    '[FCM BACKGROUND FULL PAYLOAD]',
    JSON.stringify(remoteMessage, null, 2)
  );

  // Display notification ONLY for data-only payload
  if (!remoteMessage.notification) {
    await notifee.displayNotification({
      title: remoteMessage.data?.title ?? 'Notification',
      body: remoteMessage.data?.body ?? '',
      android: {
        channelId: 'default',
        importance: AndroidImportance.HIGH,
        pressAction: { id: 'default' },
      },
    });
  }
});

/**
 * 🔔 NOTIFEE BACKGROUND EVENT HANDLER (MANDATORY)
 */
notifee.onBackgroundEvent(async ({ type, detail }) => {
  console.log(
    '[NOTIFEE BACKGROUND EVENT]',
    JSON.stringify({ type, detail }, null, 2)
  );

  if (type === EventType.PRESS) {
    console.log(
      'Notification pressed:',
      detail.notification?.id,
      detail.notification?.data
    );
  }
});

AppRegistry.registerComponent(appName, () => App);
