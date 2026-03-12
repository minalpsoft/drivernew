import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useState, useEffect } from "react";
import { View, ActivityIndicator, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import LoginScreen from './Screens/LoginScreen';
import OwnerRegistration from './Screens/OwnerRegistration';
import VehicleDetails from './Screens/VehicleDetails';
import DriverDocuments from './Screens/DriverDocuments';
import DriverVerification from './Screens/DriverVerification';
import DriverDetails from './Screens/DriverDetails';
import DrawerNavigator from './Navigation/DrawerNavigator';
import TodayCard from './components/TodayCard';
import Navigation from './Screens/Navigation';
import ForgotPassword from './Screens/ForgotPassword';
import ResetPassword from './Screens/ResetPassword';
// import messaging from '@react-native-firebase/messaging';
// import { Platform } from 'react';
// import notifee from '@notifee/react-native';

const Stack = createNativeStackNavigator();
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;

// messaging().setBackgroundMessageHandler(async remoteMessage => {
//   console.log('Message handled in the background!', remoteMessage);
// });

export default function App() {
  const [initialRoute, setInitialRoute] = useState(null);

  // useEffect(() => {
  //   if (Platform.OS === 'android') {
  //     async function createChannel() {
  //       await notifee.createChannel({
  //         id: 'default',
  //         name: 'Default Channel',
  //         importance: 4, // HIGH
  //       });
  //     }
  //     createChannel();
  //   }
  // }, []);

  // --------------------------
  // LOGIN CHECK FUNCTION
  // --------------------------
  const checkLogin = async () => {
    try {
      const token = await AsyncStorage.getItem("driverToken");
      if (!token) {
        setInitialRoute("Login");
        return;
      }

      // Validate token with backend
      const res = await fetch(`${API_BASE_URL}driver/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        setInitialRoute("DriverDashboard");
      } else {
        await AsyncStorage.removeItem("driverToken");
        setInitialRoute("Login");
      }
    } catch (error) {
      console.log("Login check failed, probably offline:", error);
      // fallback: go to dashboard if token exists, else login
      const token = await AsyncStorage.getItem("driverToken");
      setInitialRoute(token ? "DriverDashboard" : "Login");
    }
  };

  // useEffect(() => {
  //   const testFCM = async () => {
  //     const token = await messaging().getToken();
  //     console.log('FCM Token on Device:', token);
  //     alert('FCM Token: ' + token);
  //   };
  //   testFCM();
  // }, []);

  // --------------------------
  // PUSH NOTIFICATIONS SETUP
  // --------------------------
  // useEffect(() => {
  //   const registerFCMToken = async () => {
  //     try {
  //       const authStatus = await messaging().requestPermission();
  //       const enabled =
  //         authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
  //         authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  //       if (!enabled) {
  //         console.log('Push notifications permission not granted');
  //         return;
  //       }

  //       // 🔹 Get FCM token
  //       const token = await messaging().getToken();
  //       console.log('Driver FCM Token:', token);

  //       // 🔹 Send token to backend
  //       const driverToken = await AsyncStorage.getItem('driverToken'); // auth token
  //       if (driverToken) {
  //         await fetch(`${API_BASE_URL}driver/update-fcm-token`, {
  //           method: 'POST',
  //           headers: {
  //             'Content-Type': 'application/json',
  //             Authorization: `Bearer ${driverToken}`,
  //           },
  //           body: JSON.stringify({ fcmToken: token }),
  //         });
  //       }
  //     } catch (err) {
  //       console.log('Error getting FCM token:', err);
  //     }
  //   };

  //   registerFCMToken();
  // }, []);

  // useEffect(() => {
  //   const unsubscribe = messaging().onMessage(async remoteMessage => {
  //     Alert.alert(
  //       remoteMessage.notification?.title ?? 'Notification',
  //       remoteMessage.notification?.body ?? ''
  //     );
  //   });

  //   return unsubscribe;
  // }, []);
  // --------------------------
  // CHECK LOGIN ON APP START
  // --------------------------
  useEffect(() => {
    checkLogin();
  }, []);

  // --------------------------
  // SHOW LOADING WHILE INITIAL ROUTE DETERMINED
  // --------------------------
  if (!initialRoute) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // --------------------------
  // APP NAVIGATION
  // --------------------------
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName={initialRoute}>

        {/* AUTH FLOW */}
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="OwnerRegistration" component={OwnerRegistration} />
        <Stack.Screen name="VehicleDetails" component={VehicleDetails} />
        <Stack.Screen name="DriverDocuments" component={DriverDocuments} />
        <Stack.Screen name="DriverDetails" component={DriverDetails} />
        <Stack.Screen name="DriverVerification" component={DriverVerification} />
        <Stack.Screen name="TodayCard" component={TodayCard} />
        <Stack.Screen name="Navigation" component={Navigation} />
        <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
        <Stack.Screen name="ResetPassword" component={ResetPassword} />

        {/* APP FLOW */}
        <Stack.Screen name="DriverDashboard" component={DrawerNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}