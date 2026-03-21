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
import messaging from '@react-native-firebase/messaging';
import notifee, { EventType } from '@notifee/react-native';
import { navigationRef } from './navigationRef';
import { navigate } from './navigationRef';
import { Platform, PermissionsAndroid } from 'react-native';
import { Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const Stack = createNativeStackNavigator();
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;


export default function App() {
  const [initialRoute, setInitialRoute] = useState(null);

  const requestNotificationPermission = async () => {
    if (Platform.OS === 'android' && Platform.Version >= 33) {
      try {
        // Fire-and-forget
        PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
        ).then(result => {
          if (result !== PermissionsAndroid.RESULTS.GRANTED) {
            Alert.alert(
              'Enable Notifications',
              'To receive ride requests instantly, please enable notifications in settings.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Open Settings', onPress: () => Linking.openSettings() },
              ]
            );
          }
        });
      } catch (e) {
        console.log('❌ Notification permission error', e);
      }
    }
    // iOS or older Android
    return true;
  };

  useEffect(() => {
    requestNotificationPermission(); // <-- fire-and-forget
  }, []);

  const registerFCMToken = async () => {
    const hasPermission = await requestUserPermission();

    if (!hasPermission) return;

    try {
      const token = await messaging().getToken();
      console.log('Driver FCM Token:', token);

      const driverToken = await AsyncStorage.getItem('driverToken');

      if (driverToken) {
        await fetch(`${API_BASE_URL}driver/update-fcm-token`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${driverToken}`,
          },
          body: JSON.stringify({ fcmToken: token }),
        });
      }
    } catch (err) {
      console.log('Error getting FCM token:', err);
    }
  };

  useEffect(() => {
    if (Platform.OS === 'android') {
      async function createChannel() {
        await notifee.createChannel({
          id: 'default',
          name: 'Default Channel',
          importance: 4,
          sound: 'default', // ✅ enable sound
          vibration: true,
        });
      }
      createChannel();
    }
  }, []);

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
        setTimeout(() => {
          registerFCMToken();
        }, 1000);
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

  useEffect(() => {
    const getToken = async () => {
      try {
        const token = await messaging().getToken();
        console.log("Driver FCM Token:", token);
        // alert("FCM Token: " + token); 
      } catch (error) {
        console.log("Error getting FCM token:", error);
      }
    };

    getToken();
  }, []);

  useEffect(() => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      console.log('Foreground message:', remoteMessage);
      console.log('🔥 FULL MESSAGE:', JSON.stringify(remoteMessage, null, 2));
      await notifee.displayNotification({
        title: remoteMessage.data?.title || 'Notification',
        body: remoteMessage.data?.body || '',
        android: {
          channelId: 'default',
          pressAction: {
            id: 'default',
          },
        },
      });
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    checkLogin();
  }, []);

  const requestUserPermission = async () => {
    try {
      if (Platform.OS === 'android' && Platform.Version >= 33) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
        );

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          console.log('Notification permission denied');
          return false;
        }
      }

      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (!enabled) {
        console.log('Permission not granted');
        return false;
      }

      return true;
    } catch (error) {
      console.log('Permission error:', error);
      return false;
    }
  };

  useEffect(() => {
    return notifee.onForegroundEvent(({ type, detail }) => {
      if (type === EventType.PRESS) {
        const bookingId = detail.notification?.data?.bookingId;

        if (bookingId) {
          console.log('Open booking:', bookingId);

          // 👉 Navigate to screen (you’ll connect this next)
          navigate('TodayCard', { bookingId });
        }
      }
    });
  }, []);

  useEffect(() => {
    async function checkInitialNotification() {
      const initialNotification = await notifee.getInitialNotification();

      if (initialNotification) {
        const bookingId = initialNotification.notification?.data?.bookingId;

        if (bookingId) {
          navigate('TodayCard', { bookingId });
        }
      }
    }

    checkInitialNotification();
  }, []);

  if (!initialRoute) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <NavigationContainer ref={navigationRef}>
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
    </SafeAreaView>
  );
}