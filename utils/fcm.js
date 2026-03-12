// // driver/utils/fcm.js
// import messaging from '@react-native-firebase/messaging';

// export async function registerFCM() {
//   try {
//     const authStatus = await messaging().requestPermission();
//     const enabled =
//       authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
//       authStatus === messaging.AuthorizationStatus.PROVISIONAL;

//     if (!enabled) {
//       console.log('Push notifications permission not granted');
//       return null;
//     }

//     const fcmToken = await messaging().getToken();
//     console.log('Driver FCM Token:', fcmToken);
//     return fcmToken;
//   } catch (err) {
//     console.log('FCM registration error:', err);
//     return null;
//   }
// }