import { View, Text, StyleSheet, Alert } from 'react-native';
import AppLogo from '../components/AppLogo';
import AppInput from '../components/AppInput';
import AppButton from '../components/AppButton';
import { COLORS } from '../theme/colors';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { loginApi } from '../api/authService';
import { useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { registerForPushNotificationsAsync } from '../utils/notifications';
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;
import { registerFCM } from '../utils/fcm';

export default function LoginScreen() {
  const navigation = useNavigation();

  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);


  // const handleLogin = async () => {
  //   if (!mobile || !password) {
  //     Alert.alert("Error", "Mobile and password required");
  //     return;
  //   }

  //   try {
  //     setLoading(true);
  //     const res = await loginApi(mobile, password);

  //     if (res.token) {
  //       await AsyncStorage.setItem("driverToken", res.token);

  //       // Get push notification token
  //       const expoToken = await registerForPushNotificationsAsync();

  //       if (expoToken) {
  //         await fetch(`${API_BASE_URL}driver/save-token`, {
  //           method: "POST",
  //           headers: {
  //             "Content-Type": "application/json",
  //             Authorization: `Bearer ${res.token}`,
  //           },
  //           body: JSON.stringify({
  //             fcmToken: expoToken,
  //           }),
  //         });
  //       }

  //       // success
  //       navigation.replace("DriverDashboard");
  //     } else {
  //       Alert.alert("Login Failed", res.message || "Invalid credentials");
  //     }
  //   } catch (err) {
  //     console.log("LOGIN ERROR:", err);

  //     // Server down / network issue
  //     if (!err.response) {
  //       Alert.alert("Server Error", "Server is not responding");
  //     }
  //     // Wrong credentials
  //     else if (err.response.status === 401) {
  //       Alert.alert("Login Failed", "Invalid credentials");
  //     }
  //     // Other API errors
  //     else {
  //       Alert.alert("Error", err.response?.data?.message || "Something went wrong");
  //     }
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleLogin = async () => {
    if (!mobile || !password) {
      Alert.alert("Error", "Mobile and password required");
      return;
    }

    try {
    const res = await loginApi(mobile, password);

    if (res.token) {
      await AsyncStorage.setItem('driverToken', res.token);

      const fcmToken = await registerFCM();
      if (fcmToken) {
        await fetch(`${API_BASE_URL}driver/save-token`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${res.token}`,
          },
          body: JSON.stringify({ fcmToken }),
        });
      }

      navigation.replace('DriverDashboard');
    }
  } catch (err) {
    console.log('LOGIN ERROR:', err);
  } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={['#ffffff', '#f2f6ff']}
      style={styles.container}
    >

      <AppLogo />

      <Text style={styles.title}>Driver Login</Text>

      <AppInput placeholder="Enter Mobile Number" keyboardType="number-pad"
        onChangeText={setMobile} />
      <AppInput
        placeholder="Enter Password"
        secureTextEntry={!showPassword}
        value={password}
        onChangeText={setPassword}
        rightIcon={showPassword ? "eye-off" : "eye"}
        onRightIconPress={() => setShowPassword(!showPassword)}
      />
      <AppButton title={loading ? "Logging in..." : "Submit"} onPress={handleLogin} />

      <View style={styles.links}>
        <Text style={styles.link} onPress={() => navigation.navigate('ForgotPassword')}>Forgot Password</Text>
        <Text style={styles.link} onPress={() => navigation.navigate('DriverDetails')} >Create Account</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9FC',
    padding: 20,
    // justifyContent: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
    marginTop: 40,
    marginBottom: 30,
  },
  // card: {
  //   backgroundColor: '#fff',
  //   borderRadius: 20,
  //   padding: 20,
  //   marginTop: 20,
  //   elevation: 5,
  //   shadowColor: '#000',
  //   shadowOpacity: 0.1,
  //   shadowRadius: 10,
  // },

  links: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    paddingHorizontal: 6,
  },
  link: {
    color: '#1E88E5',
    fontSize: 14,
    fontWeight: '500',
  },

});
