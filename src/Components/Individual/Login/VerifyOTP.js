// OtpScreen.js
import React, { useRef, useState, useEffect, useContext } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  Platform,
  Image,
} from 'react-native';
import { registerPushToken, verifyCustomerOtp } from '../../../services/auth';
import { AuthContext } from '../../../context/AuthContext';
import { getFcmTokenSafely } from '../../../utils/fcm';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
const TOKEN_KEY = 'tempToken';

const OtpScreen = ({ route, navigation }) => {
  // const phone = route?.params?.phone ?? '7799766177';
  const { login } = useContext(AuthContext);
  const flow = route?.params?.flow ?? "LOGIN";
const exists = route?.params?.exists ?? false;


  const [otp, setOtp] = useState(['', '', '', '']);
  const [timer, setTimer] = useState(30);

  const inputRefs = [
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
  ];
 const [tempToken, setTempToken] = useState(route?.params?.tempToken ?? null);
  const phone = route?.params?.phone;

useEffect(() => {
  if (flow === "LOGIN" && !tempToken) {
    (async () => {
      const tok = await AsyncStorage.getItem(TOKEN_KEY);
      setTempToken(tok);
    })();
  }
}, []);

  // countdown
  React.useEffect(() => {
    if (timer === 0) return;
    const interval = setInterval(() => setTimer(prev => prev - 1), 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = (text, index) => {
    const digits = text.replace(/[^0-9]/g, '');
    const newOtp = [...otp];
    newOtp[index] = digits;
    setOtp(newOtp);

    if (digits && index < 3) {
      inputRefs[index + 1].current?.focus();
    }

    if (!digits && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const handleResend = () => {
    if (timer !== 0) return;
    setOtp(['', '', '', '']);
    inputRefs[0].current?.focus();
    setTimer(30);
    // call resend API here, e.g. sendCustomerOtp(phone)
  };





const handleVerify = async () => {
  const code = otp.join('');

  if (code.length !== 4) {
    Alert.alert('Invalid OTP', 'Enter valid OTP');
    return;
  }

  let fcmToken, deviceId;

  try {
    fcmToken = await getFcmTokenSafely();
    if (!fcmToken) throw new Error('FCM token missing');

    const deviceBrand = await DeviceInfo.getBrand();
    const deviceModel = await DeviceInfo.getModel();
    deviceId = `${deviceBrand} ${deviceModel}`;

    const res = await verifyCustomerOtp({
      phone,
      otp: code,
      fcmToken,
      platform: Platform.OS,
      deviceId,
    });

    console.log('VERIFY RESPONSE', res);

    /**
     * ✅ EXISTING USER → LOGIN
     */
    const data = res?.data;

    if (!data?.token) {
      throw new Error('Token missing for existing user');
    }

    await AsyncStorage.multiSet([
      ['tempToken', data.token],
      ['userRole', 'customer'],
      ['customerId', String(data.id)],
      ['fullname', data.fullName || ''],
      ['email', data.email || ''],
      ['phone', data.phoneNumber || ''],
    ]);

    await login(data.token, 'customer');

  } catch (err) {
    const apiError = err?.response?.data;
    console.log('OTP VERIFY ERROR:', apiError || err);

    /**
     * 🆕 NEW USER (EXPECTED CASE)
     */
    if (
      exists === false &&
      apiError?.error === 'Bad credentials'
    ) {
      console.log('New user → navigating to SelectState');

      navigation.replace('SelectStateScreen', {
        phone,
        fcmToken,
        deviceId,
        platform: Platform.OS,
      });
      return;
    }

    /**
     * ❌ REAL ERROR
     */
    Alert.alert('Error', 'Invalid or expired OTP');
  }
};











return (
  <SafeAreaView style={styles.container}>
    <StatusBar barStyle="light-content" backgroundColor="#0b1410" />

    {/* Bubble Background */}
    <View style={styles.bubbleOne} />
    <View style={styles.bubbleTwo} />
    <View style={styles.bubbleThree} />
    <View style={styles.bubbleFour} />

    {/* White Card */}
    <View style={styles.card}>
        <View style={styles.logoWrapper}>
              <View style={styles.logoBox}>
                <Image
                  source={require('../../../../assets/Recollect logo.png')} // replace with your icon
                  style={styles.logo}
                />
              </View>
            </View>
      <Text style={styles.headingTop}>OTP</Text>
      <Text style={styles.headingBottom}>Verification</Text>

      <Text style={styles.subtitle}>
        We have sent a verification code to
      </Text>
      <Text style={styles.phoneText}>+91 {phone}</Text>

      {/* OTP Boxes */}
      <View style={styles.otpRow}>
        {otp.map((value, index) => (
          <TextInput
            key={index}
            ref={inputRefs[index]}
            style={[
              styles.otpInput,
              value && styles.otpInputActive,
            ]}
            keyboardType="number-pad"
            maxLength={1}
            value={value}
            onChangeText={text => handleChange(text, index)}
          />
        ))}
      </View>

      {/* Resend */}
      <View style={styles.resendRow}>
        <Text style={styles.resendText}>Didn’t get OTP?</Text>
        <TouchableOpacity onPress={handleResend} disabled={timer !== 0}>
          <Text
            style={[
              styles.resendLink,
              { opacity: timer === 0 ? 1 : 0.4 },
            ]}
          >
            Resend {timer > 0 ? `in ${timer}s` : ''}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Verify Button */}
      <TouchableOpacity
        style={[
          styles.verifyButton,
          { opacity: otp.join('').length === 4 ? 1 : 0.6 },
        ]}
        disabled={otp.join('').length !== 4}
        onPress={handleVerify}
        activeOpacity={0.85}
      >
        <Text style={styles.verifyText}>Verify OTP</Text>
      </TouchableOpacity>
    </View>
  </SafeAreaView>
);

};

export default OtpScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },

  /* Card */
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },

  headingTop: {
    fontSize: 22,
    color: '#111827',
    fontFamily: 'Poppins-SemiBold',
  },

  headingBottom: {
    fontSize: 30,
    color: '#111827',
    fontFamily: 'Poppins-SemiBold',
    marginBottom: 12,
  },

  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    fontFamily: 'Poppins-Regular',
  },

  phoneText: {
    fontSize: 16,
    color: '#000',
    fontFamily: 'Poppins-Medium',
    marginTop: 6,
    marginBottom: 28,
  },
logoWrapper: {
  alignItems: 'center',
  marginBottom: '2%',
},

logoBox: {
  width: '100%',
  height: 96,
  borderRadius: 28,
  // backgroundColor: '#0f1f18',
  alignItems: 'center',
  justifyContent: 'center',

  // softer modern glow
  // shadowColor: '#e32d2d',
  // shadowOpacity: 0.35,
  // shadowRadius: 28,
  // elevation: 12,
},


logo: {
  width: 250,
  height: 60,
  resizeMode: "contain",
  // marginBottom: 10,
  // tintColor:'#fff'
},
  /* OTP */
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },

  otpInput: {
    width: 60,
    height: 60,
    borderRadius: 16,
    borderColor:'#555555ff',
    backgroundColor: '#F3F4F6',
    textAlign: 'center',
    fontSize: 22,
    color: '#111827',
    fontFamily: 'Poppins-SemiBold',
    borderWidth:0.5
  },

  otpInputActive: {
    borderWidth: 2,
    borderColor: '#E5242C',
    backgroundColor: '#FDEEEF',
  },

  /* Resend */
  resendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 28,
  },

  resendText: {
    fontSize: 13,
    color: '#6B7280',
    fontFamily: 'Poppins-Regular',
    marginRight: 6,
  },

  resendLink: {
    fontSize: 13,
    color: '#E5242C',
    fontFamily: 'Poppins-SemiBold',
  },

  /* Button */
  verifyButton: {
    height: 56,
    borderRadius: 18,
    backgroundColor: '#E5242C',
    justifyContent: 'center',
    alignItems: 'center',
  },

  verifyText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontFamily: 'Poppins-SemiBold',
  },

  /* Bubbles */
  bubbleOne: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(216, 36, 36, 0.38)',
    top: -40,
    left: -50,
  },

  bubbleTwo: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(216, 36, 36, 0.38)',
    top: 120,
    right: -40,
  },

  bubbleThree: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(216, 36, 36, 0.38)',
    bottom: -90,
    left: -60,
  },

  bubbleFour: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(216, 36, 36, 0.38)',
    bottom: 80,
    right: -50,
  },
});

