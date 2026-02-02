import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useContext, useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,Alert
} from 'react-native';
import { getConfirmTerms, registerCustomer } from '../../../services/auth';
import { AuthContext } from '../../../context/AuthContext';
import Markdown from 'react-native-markdown-display';

const ConfirmTerms = ({ navigation,route }) => {
   const { login } = useContext(AuthContext);
     const { stateId, name, email,phone, fcmToken,
    deviceId,
    platform, } = route.params;
     console.log("route",name,email,phone, fcmToken,
    deviceId,
    platform,);
      const [terms, setTerms] = useState([]);
  const [consents, setConsents] = useState({});
  const [loading, setLoading] = useState(true);
  // const [consents, setConsents] = useState({
  //   account: false,
  //   privacy: false,
  //   location: false,
  //   address: false,
  //   processing: false,
  //   optional: false,
  // });


useEffect(() => {
  fetchTerms();
}, []);

const fetchTerms = async () => {
  try {
    const res = await getConfirmTerms();
    const list = res?.data || [];

    // Build consent state using index
    const initialState = {};
    list.forEach((_, index) => {
      initialState[index] = false;
    });

    setTerms(list);
    setConsents(initialState);
  } catch (error) {
    console.log('CONFIRM TERMS ERROR', error);
  } finally {
    setLoading(false);
  }
};





const toggle = index =>
  setConsents(prev => ({ ...prev, [index]: !prev[index] }));



const mandatoryAccepted = terms
  .map((item, index) => ({ ...item, index }))
  .filter(item => !item.optional)
  .every(item => consents[item.index]);


const handleContinue = async () => {
  if (!mandatoryAccepted) return;

  const optionalIndex = terms.findIndex(t => t.optional);

  try {
    const safeFcmToken =
      fcmToken || (await AsyncStorage.getItem('fcmToken'));

    const safeDeviceId =
      deviceId || (await AsyncStorage.getItem('deviceId'));

    const safePlatform = platform || 'android';

    if (!safeFcmToken || !safeDeviceId) {
      throw new Error('Device information missing');
    }

    const payload = {
      name,
      phoneNumber: `+91${phone}`,
      email,
      userType: 'individual',

      // 🔥 REQUIRED AT ROOT
      platform: safePlatform,

      stateId,
      isOptional: optionalIndex !== -1 ? consents[optionalIndex] : false,

      // 🔥 REQUIRED NESTED
      fcm: {
        fcmToken: String(safeFcmToken),
        platform: safePlatform,
        deviceId: String(safeDeviceId),
      },
    };

    console.log('REGISTER PAYLOAD ✅', payload);

    const result = await registerCustomer(payload);

    const token = result?.data?.token;
    if (!token) {
      throw new Error('Token missing from server');
    }

    await AsyncStorage.multiSet([
      ['userToken', token],
      ['tempToken', token],
      ['fullname', result?.data?.fullName ?? name],
      ['email', result?.data?.email ?? email],
      ['customerId', String(result?.data?.id ?? '')],
      ['phone', result?.data?.phoneNumber ?? phone],
      ['userRole', 'customer'],
    ]);

    await login(token, 'customer');

  } catch (error) {
    console.log(
      'REGISTER CUSTOMER ERROR:',
      error?.response?.data || error
    );

    Alert.alert(
      'Registration Failed',
      error?.response?.data?.error ||
      error?.message ||
      'Something went wrong'
    );
  }
};













const Consent = ({ checked, onPress, text, optional }) => (
  <TouchableOpacity
    style={styles.consentRow}
    onPress={onPress}
    activeOpacity={0.8}
  >
    <View style={[styles.checkbox, checked && styles.checkedBox]}>
      {checked && <Text style={styles.check}>✓</Text>}
    </View>

    <View style={{ flex: 1 }}>
      <Markdown
        style={{
          body: {
            color: optional ? '#9CA3AF' : '#E5E7EB',
            fontSize: 14,
            lineHeight: 22,
            fontFamily: 'Poppins-Regular',
          },
          link: {
            color: '#A7F3D0',
            fontFamily: 'Poppins-SemiBold',
            textDecorationLine: 'none', // ✅ remove underline
          },
          linkText: {
            textDecorationLine: 'none', // ✅ extra safety
          },
        }}
      >
        {text}
      </Markdown>
    </View>
  </TouchableOpacity>
);




  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
        <View style={styles.iconCircle}>
  <Text style={styles.icon}>🔒</Text>
</View>

          <Text style={styles.title}>Confirmation</Text>
          <Text style={styles.subtitle}>
            Please review and confirm your consents
          </Text>
        </View>

        {/* Consents */}
<View style={styles.card}>
  {terms.map((item, index) => (
    <Consent
      key={`consent-${index}`}   // ✅ UNIQUE & STABLE
      checked={consents[index]}
      onPress={() => toggle(index)}
      optional={item.optional}
      text={item.value}
    />
  ))}
</View>



        {/* Continue */}
        <TouchableOpacity
          style={[
            styles.button,
            { opacity: mandatoryAccepted ? 1 : 0.4 },
          ]}
          disabled={!mandatoryAccepted}
          onPress={handleContinue}
        >
          <Text style={styles.buttonText}>Submit</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ConfirmTerms;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b1410',
    padding: 20,
  },

  header: {
    alignItems: 'center',
    marginBottom: 24,
    marginTop:'13%'
  },

  iconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#187D57',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },

  icon: {
    fontSize: 30,
    color: '#fff',
  },

  title: {
    fontSize: 26,
    color: '#fff',
    fontFamily: 'Poppins-SemiBold',
  },

  subtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 6,
    fontFamily: 'Poppins-Regular',
  },

  card: {
    backgroundColor: '#111827',
    borderRadius: 18,
    padding: 18,
    marginBottom: 24,
  },

  consentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 18,
  },

  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#6EE7B7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 3,
  },

  checkedBox: {
    backgroundColor: '#187D57',
  },

  check: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },

  consentText: {
    flex: 1,
    fontSize: 14,
    color: '#E5E7EB',
    lineHeight: 22,
    fontFamily: 'Poppins-Regular',
  },

  link: {
    color: '#A7F3D0',
    fontFamily: 'Poppins-SemiBold',
  },

  button: {
    height: 56,
    borderRadius: 18,
    backgroundColor: '#187D57',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },

  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
  },
});
