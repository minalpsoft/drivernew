// import * as Notifications from 'expo-notifications';
// import * as Device from 'expo-device';
// import Constants from 'expo-constants';

// export async function registerForPushNotificationsAsync() {
//   if (!Device.isDevice) {
//     alert('Must use physical device for Push Notifications');
//     return;
//   }

//   const { status: existingStatus } = await Notifications.getPermissionsAsync();
//   let finalStatus = existingStatus;

//   if (existingStatus !== 'granted') {
//     const { status } = await Notifications.requestPermissionsAsync();
//     finalStatus = status;
//   }

//   if (finalStatus !== 'granted') {
//     alert('Permission not granted!');
//     return;
//   }

//   const token = (await Notifications.getExpoPushTokenAsync()).data;

//   console.log('Driver Push Token:', token);

//   return token;
// }