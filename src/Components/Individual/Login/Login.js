import React, { useContext, useState } from 'react';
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
  ActivityIndicator,
} from 'react-native';
import { sendCustomerOtp } from '../../../services/auth';
import { AuthContext } from '../../../context/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';

const TOKEN_KEY = 'tempToken';

const SignInScreen = ({ navigation }) => {
  const [phone, setPhone] = useState('');
  const { login } = useContext(AuthContext);
const [loading, setLoading] = useState(false);

  const isValid = phone.length === 10;

const handleContinue = async () => {
  if (!isValid || loading) return;

  try {
    setLoading(true);

    const res = await sendCustomerOtp(phone);
    console.log("OTPV", res);

    const tempToken =
      res?.data?.token ?? res?.data?.data?.token ?? null;

    const exists = res?.data?.exists ?? false;

    navigation.navigate('OtpScreen', {
      phone,
      tempToken,
      exists,
    });

  } catch (err) {
    const apiError =
      err?.response?.data?.error ||
      err?.response?.data?.message ||
      'Failed to send OTP';

    console.log('SEND CUSTOMER OTP ERROR:', err?.response?.data || err);

    Alert.alert('Unable to Send OTP', apiError);
  } finally {
    setLoading(false);
  }
};




  return (
    <SafeAreaView style={styles.container}>
      
      <StatusBar barStyle="light-content" backgroundColor="#187D57" />
      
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
        <Text style={styles.title}>Welcome Back 👋</Text>

        <Text style={styles.subtitle}>
          Let’s make waste management{'\n'}simple & sustainable
        </Text>

        <Text style={styles.label}>Mobile Number</Text>

        <View style={styles.phoneRow}>
          <View style={styles.countryCodeBox}>
            <Text style={styles.countryCodeText}>+91</Text>
          </View>

          <TextInput
            style={styles.phoneInput}
            placeholder="Enter mobile number"
            placeholderTextColor="#9CA3AF"
            keyboardType="number-pad"
            maxLength={10}
            value={phone}
            onChangeText={setPhone}
          />
        </View>

     <TouchableOpacity
  style={[
    styles.continueButton,
    { opacity: isValid && !loading ? 1 : 0.6 },
  ]}
  disabled={!isValid || loading}
  onPress={handleContinue}
  activeOpacity={0.85}
>
  {loading ? (
    <ActivityIndicator color="#fff" />
  ) : (
    <Text style={styles.continueText}>Continue</Text>
  )}
</TouchableOpacity>


        <Text style={styles.footerText}>
          You’ll receive a one-time password (OTP)
        </Text>
    

      </View>
    </SafeAreaView>
  );
};

export default SignInScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
bubbleOne: {
  position: 'absolute',
  width: 190,
  height: 190,
  borderRadius: 95,
  backgroundColor: '#FFF1EB',
  top: -50,
  left: -60,
},
signupText: {
  marginTop: 18,
  fontSize: 14,
  color: '#6B7280',
  textAlign: 'center',
  fontFamily: 'Poppins-Regular',
},
signupLink: {
  color: '#E5242C',
  fontFamily: 'Poppins-SemiBold',
},

bubbleTwo: {
  position: 'absolute',
  width: 130,
  height: 130,
  borderRadius: 65,
  backgroundColor: '#FFF1EB',
  top: 140,
  right: -40,
},

bubbleThree: {
  position: 'absolute',
  width: 240,
  height: 240,
  borderRadius: 120,
  backgroundColor: '#FFF1EB',
  bottom: -90,
  left: -50,
},

bubbleFour: {
  position: 'absolute',
  width: 150,
  height: 150,
  borderRadius: 75,
  backgroundColor: '#FFF1EB',
  bottom: 70,
  right: -55,
},


bubbleFour: {
  position: 'absolute',
  width: 80,
  height: 140,
  borderRadius: 70,
  backgroundColor: '#FFF1EB',
  bottom: 60,
  right: -50,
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
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },

  title: {
    fontSize: 28,
    color: '#111827',
    fontFamily: 'Poppins-SemiBold',
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 15,
    color: '#4B5563',
    fontFamily: 'Poppins-Regular',
    marginBottom: 28,
    lineHeight: 22,
  },

  label: {
    fontSize: 14,
    color: '#374151',
    fontFamily: 'Poppins-Medium',
    marginBottom: 8,
  },

  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },

  countryCodeBox: {
    width: 70,
    height: 54,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },

  countryCodeText: {
    fontSize: 16,
    color: '#111827',
    fontFamily: 'Poppins-Medium',
  },

  phoneInput: {
    flex: 1,
    height: 54,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#111827',
    fontFamily: 'Poppins-Regular',
  },

  continueButton: {
    height: 56,
    borderRadius: 18,
    backgroundColor: '#E5242C',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },

  continueText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontFamily: 'Poppins-SemiBold',
  },

  footerText: {
    marginTop: 16,
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    fontFamily: 'Poppins-Regular',
  },
});
