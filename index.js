import 'react-native-gesture-handler';
import { registerRootComponent } from 'expo';
import App from './App';
import messaging from '@react-native-firebase/messaging';
import notifee from '@notifee/react-native'; // ✅ ADD THIS

messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('📦 Background message:', remoteMessage);

  await notifee.displayNotification({
    title: remoteMessage.data?.title || 'Notification',
    body: remoteMessage.data?.body || '',
    android: {
      channelId: 'default',
      pressAction: { id: 'default' },
    },
  });
});

registerRootComponent(App);